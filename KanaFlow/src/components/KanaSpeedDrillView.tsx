import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CONFUSING_GROUPS, STAGES } from '../data';
import { formatShortDate, shuffleArray } from '../utils/profile';
import { AnalyticsView } from './AnalyticsView';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile } from '../types';

interface KanaSpeedDrillViewProps {
  stageIdx: number;
  profile: UserProfile;
  theme: ThemePalette;
  hardMode: boolean;
  reverseMode: boolean;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBackToMenu: () => void;
  onGoLesson: (stageIdx: number) => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
}

export const KanaSpeedDrillView: React.FC<KanaSpeedDrillViewProps> = ({
  stageIdx,
  profile,
  theme,
  hardMode,
  reverseMode,
  onUpdateProfile,
  onPlaySound,
  onBackToMenu,
  onGoLesson,
  onToast,
}) => {
  const stage = STAGES[stageIdx];

  const activePool = useMemo(() => {
    const pool: Record<string, string> = {};
    for (let i = 0; i <= stageIdx; i += 1) {
      if (STAGES[i].type === stage.type) {
        Object.assign(pool, STAGES[i].chars);
      }
    }
    return pool;
  }, [stageIdx, stage.type]);

  const isHardModeApplicable = useMemo(() => {
    if (!hardMode) return false;
    const unlocked = profile.unlocked_stages;
    return (
      (stage.type === 'hiragana' && unlocked.includes(4)) ||
      (stage.type === 'katakana' && unlocked.includes(9))
    );
  }, [hardMode, profile.unlocked_stages, stage.type]);

  const [phase, setPhase] = useState<'mark' | 'drill' | 'results'>('mark');
  const [markedUncertain, setMarkedUncertain] = useState<Set<string>>(new Set());
  const [initialMarked, setInitialMarked] = useState<Set<string>>(new Set());

  const [currentChar, setCurrentChar] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [correctOpt, setCorrectOpt] = useState('');
  const [feedback, setFeedback] = useState<{ text: string; color: string }>({
    text: 'Press keys 1-4 or click an answer',
    color: theme.subtext,
  });

  const [sessionTimes, setSessionTimes] = useState<number[]>([]);
  const [sessionCharTimes, setSessionCharTimes] = useState<Record<string, number[]>>({});
  const [improvedChars, setImprovedChars] = useState<string[]>([]);
  const startTimeRef = useRef<number>(Date.now());
  const lastCharRef = useRef<string>('');
  const unlockedToastSentRef = useRef<boolean>(false);

  const stageMasteryCount = useMemo(() => {
    const currChars = Object.keys(stage.chars);
    let mastered = 0;
    for (const c of currChars) {
      const s = profile.stats[c];
      if (s && s.times.length >= 2) {
        const recent = s.times.slice(-3);
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
        if (avg <= profile.mastery_threshold) {
          mastered += 1;
        }
      }
    }
    return { mastered, total: currChars.length };
  }, [profile.stats, profile.mastery_threshold, stage.chars]);

  const strugglingList = useMemo(() => {
    const scored: { penalty: number; char: string; romaji: string; avg: number }[] = [];
    for (const [char, romaji] of Object.entries(activePool)) {
      const s = profile.stats[char];
      if (s && s.times.length > 0) {
        const recent = s.times.slice(-3);
        const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
        const penalty = avg + s.errors * 0.8 + (markedUncertain.has(char) ? 1.5 : 0);
        if (avg > profile.mastery_threshold || s.errors > 0 || markedUncertain.has(char)) {
          scored.push({ penalty, char, romaji, avg });
        }
      }
    }
    scored.sort((a, b) => b.penalty - a.penalty);
    return scored.slice(0, 5);
  }, [activePool, profile.stats, profile.mastery_threshold, markedUncertain]);

  const pickWeightedChar = useCallback(
    (statsMap: UserProfile['stats'], markedSet: Set<string>) => {
      const chars = Object.keys(activePool);
      const weights = chars.map((c) => {
        const s = statsMap[c] ?? { times: [], errors: 0 };
        const recent = s.times.slice(-3);
        const avgTime = recent.length > 0 ? recent.reduce((a, b) => a + b, 0) / recent.length : 3.0;
        let w = avgTime + s.errors * 1.5;
        if (markedSet.has(c)) w *= 2.5;
        if (c in stage.chars) w *= 1.5;
        return Math.max(w, 0.1);
      });

      const pickOne = () => {
        const totalW = weights.reduce((a, b) => a + b, 0);
        let r = Math.random() * totalW;
        for (let i = 0; i < chars.length; i += 1) {
          r -= weights[i];
          if (r <= 0) return chars[i];
        }
        return chars[chars.length - 1];
      };

      let chosen = pickOne();
      if (chars.length > 1) {
        let guard = 0;
        while (chosen === lastCharRef.current && guard < 15) {
          chosen = pickOne();
          guard += 1;
        }
      }
      return chosen;
    },
    [activePool, stage.chars]
  );

  const loadNextQuestion = useCallback(
    (statsMap: UserProfile['stats'], markedSet: Set<string>) => {
      const ch = pickWeightedChar(statsMap, markedSet);
      lastCharRef.current = ch;
      const romajiAns = activePool[ch];
      const corr = reverseMode ? ch : romajiAns;

      const distractors: string[] = [];
      if (isHardModeApplicable) {
        for (const group of CONFUSING_GROUPS) {
          if (group.includes(ch)) {
            for (const peer of group) {
              if (peer !== ch && peer in activePool) {
                const optVal = reverseMode ? peer : activePool[peer];
                if (optVal !== corr && !distractors.includes(optVal)) {
                  distractors.push(optVal);
                }
              }
            }
          }
        }
      }

      const allPool = reverseMode
        ? Object.keys(activePool)
        : Array.from(new Set(Object.values(activePool)));
      const remaining = allPool.filter((item) => item !== corr && !distractors.includes(item));
      const extra = shuffleArray(remaining).slice(0, Math.max(0, 3 - distractors.length));

      const opts = shuffleArray([...distractors.slice(0, 3), ...extra, corr]);
      setCurrentChar(ch);
      setCorrectOpt(corr);
      setOptions(opts);
      startTimeRef.current = Date.now();
    },
    [activePool, isHardModeApplicable, pickWeightedChar, reverseMode]
  );

  const startTraining = () => {
    onPlaySound('click');
    setInitialMarked(new Set(markedUncertain));
    setSessionTimes([]);
    setSessionCharTimes({});
    lastCharRef.current = '';
    setFeedback({ text: 'Press keys 1-4 or click an answer', color: theme.subtext });
    loadNextQuestion(profile.stats, markedUncertain);
    setPhase('drill');
  };

  const handleAnswer = useCallback(
    (idx: number) => {
      if (phase !== 'drill' || !currentChar || idx >= options.length) return;
      const elapsed = Math.round(Math.min((Date.now() - startTimeRef.current) / 1000, 5.0) * 1000) / 1000;
      const selected = options[idx];
      const romaji = activePool[currentChar];
      const isCorrect = selected === correctOpt;

      const nextMarked = new Set(markedUncertain);
      const prevStat = profile.stats[currentChar] ?? { times: [], errors: 0, streak_ok: 0 };
      let nextTimes = [...prevStat.times];
      let nextErrors = prevStat.errors ?? 0;
      let nextStreakOk = prevStat.streak_ok ?? 0;

      if (isCorrect) {
        onPlaySound('correct');
        nextTimes.push(elapsed);
        if (elapsed <= profile.mastery_threshold) {
          nextStreakOk += 1;
          if (nextStreakOk >= 2) {
            nextErrors = 0;
            nextTimes = [elapsed, elapsed];
            nextMarked.delete(currentChar);
          }
        } else {
          nextStreakOk = 0;
        }
        setFeedback({ text: `Correct! (${elapsed.toFixed(2)}s)`, color: theme.green });
      } else {
        onPlaySound('wrong');
        nextErrors += 1;
        nextStreakOk = 0;
        nextTimes.push(5.0);
        setFeedback({ text: `Wrong! '${currentChar}' = '${romaji}'`, color: theme.red });
      }

      if (nextTimes.length > 15) {
        nextTimes = nextTimes.slice(-15);
      }

      const recordedTime = isCorrect ? elapsed : 5.0;
      setSessionTimes((prev) => [...prev, recordedTime]);
      setSessionCharTimes((prev) => ({
        ...prev,
        [currentChar]: [...(prev[currentChar] ?? []), recordedTime],
      }));
      setMarkedUncertain(nextMarked);

      const updatedStats: UserProfile['stats'] = {
        ...profile.stats,
        [currentChar]: {
          times: nextTimes,
          errors: nextErrors,
          streak_ok: nextStreakOk,
        },
      };

      // Check stage unlock
      const currChars = Object.keys(stage.chars);
      let masteredNow = 0;
      for (const c of currChars) {
        const s = updatedStats[c];
        if (s && s.times.length >= 2) {
          const rec = s.times.slice(-3);
          const avg = rec.reduce((a, b) => a + b, 0) / rec.length;
          if (avg <= profile.mastery_threshold) masteredNow += 1;
        }
      }

      const nextStageIdx = stageIdx + 1;
      const shouldUnlock =
        masteredNow >= currChars.length &&
        nextStageIdx < STAGES.length &&
        !profile.unlocked_stages.includes(nextStageIdx);

      onUpdateProfile((prev) => {
        const nextUnlocked = shouldUnlock
          ? [...prev.unlocked_stages, nextStageIdx].sort((a, b) => a - b)
          : prev.unlocked_stages;
        return {
          ...prev,
          stats: updatedStats,
          unlocked_stages: nextUnlocked,
        };
      });

      if (shouldUnlock && !unlockedToastSentRef.current) {
        unlockedToastSentRef.current = true;
        onToast(`Great job, ${profile.username}! Next stage unlocked 🎉`, 'green');
      }

      loadNextQuestion(updatedStats, nextMarked);
    },
    [
      phase,
      currentChar,
      options,
      activePool,
      correctOpt,
      markedUncertain,
      profile.stats,
      profile.mastery_threshold,
      profile.unlocked_stages,
      profile.username,
      onPlaySound,
      theme.green,
      theme.red,
      stage.chars,
      stageIdx,
      onUpdateProfile,
      onToast,
      loadNextQuestion,
    ]
  );

  useEffect(() => {
    if (phase !== 'drill') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleAnswer]);

  const stopAndShowResults = () => {
    onPlaySound('click');
    const imp: string[] = [];
    for (const ch of initialMarked) {
      const cTimes = sessionCharTimes[ch] ?? [];
      if (cTimes.length > 0) {
        const avg = cTimes.reduce((a, b) => a + b, 0) / cTimes.length;
        if (avg <= profile.mastery_threshold) {
          imp.push(`${ch} (${activePool[ch] ?? ''})`);
        }
      }
    }
    setImprovedChars(imp);

    if (sessionTimes.length >= 3) {
      const avg = Math.round((sessionTimes.reduce((a, b) => a + b, 0) / sessionTimes.length) * 100) / 100;
      onUpdateProfile((prev) => ({
        ...prev,
        history: [...prev.history, { date: formatShortDate(), avg_time: avg }],
      }));
    }

    setPhase('results');
  };

  if (phase === 'mark') {
    const items = Object.entries(stage.chars);
    const isLarge = items.length > 16;

    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <h2 className="text-lg font-bold text-center mb-1" style={{ color: theme.fg }}>
          Click Characters You Are Unsure About (Turns Yellow)
        </h2>
        <p className="text-xs text-center mb-4" style={{ color: theme.subtext }}>
          Marked characters will appear much more frequently during your endless speed drill.
        </p>

        <div
          className={`grid gap-2 ${isLarge ? 'grid-cols-7 max-w-3xl' : 'grid-cols-5 max-w-xl'} w-full`}
        >
          {items.map(([char, romaji]) => {
            const shortR = romaji.includes('small') ? 'small っ' : romaji;
            const isMarked = markedUncertain.has(char);
            return (
              <button
                key={char}
                type="button"
                onClick={() => {
                  onPlaySound('click');
                  setMarkedUncertain((prev) => {
                    const next = new Set(prev);
                    if (next.has(char)) next.delete(char);
                    else next.add(char);
                    return next;
                  });
                }}
                className={`kf-btn rounded-xl border font-bold cursor-pointer ${isLarge ? 'py-2 text-sm' : 'py-3 text-lg'}`}
                style={{
                  backgroundColor: isMarked ? theme.yellow : theme.card,
                  borderColor: theme.border,
                  color: isMarked ? '#1e1e2e' : theme.fg,
                }}
              >
                <div>{char}</div>
                <div className="text-xs opacity-80">({shortR})</div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 mt-6">
          <button
            type="button"
            onClick={() => onGoLesson(stageIdx)}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl border cursor-pointer"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
          >
            Back to Lesson
          </button>
          <button
            type="button"
            onClick={startTraining}
            className="kf-btn text-base font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Start Endless Speed Drill ▶
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    return (
      <AnalyticsView
        theme={theme}
        history={profile.history}
        improvedChars={improvedChars}
        onBack={onBackToMenu}
      />
    );
  }

  const promptDisplay = reverseMode ? activePool[currentChar] : currentChar;

  return (
    <div className="kf-view-enter flex-1 max-w-5xl w-full mx-auto px-6 py-5 flex flex-col md:flex-row gap-6">
      <div className="flex-1 flex flex-col items-center justify-center">
        {(isHardModeApplicable || reverseMode) && (
          <div className="flex flex-wrap items-center gap-2 mb-2 text-xs font-semibold">
            {isHardModeApplicable && (
              <span style={{ color: theme.red }}>Hard Mode Active</span>
            )}
            {isHardModeApplicable && reverseMode && <span style={{ color: theme.subtext }}>·</span>}
            {reverseMode && (
              <span style={{ color: theme.accent }}>Reverse Mode</span>
            )}
          </div>
        )}

        <div
          className="px-4 py-2 rounded-xl border text-sm font-semibold tabular-nums mb-4 text-center"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
        >
          Stage Unlock Progress: {stageMasteryCount.mastered} / {stageMasteryCount.total} mastered (&lt; {profile.mastery_threshold}s)
        </div>

        <div
          className={`${reverseMode ? 'text-[72px]' : 'text-[105px]'} leading-none font-bold my-2`}
          style={{ color: theme.fg }}
        >
          {promptDisplay}
        </div>

        <div className="text-sm font-semibold tabular-nums my-2" style={{ color: feedback.color }}>
          {feedback.text}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3 w-full max-w-md">
          {options.map((opt, idx) => (
            <button
              key={`${opt}-${idx}`}
              type="button"
              onClick={() => handleAnswer(idx)}
              className="kf-btn text-xl font-bold py-4 px-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.btn_fg }}
            >
              <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
              {opt}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={stopAndShowResults}
          className="kf-btn mt-6 text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
          style={{ backgroundColor: theme.red, color: '#ffffff' }}
        >
          Stop Drill &amp; See Results
        </button>
      </div>

      <aside
        className="w-full md:w-60 rounded-2xl border p-4 flex flex-col"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <h3 className="text-sm font-bold text-center mb-3" style={{ color: theme.red }}>
          Struggling Characters
        </h3>

        {strugglingList.length === 0 ? (
          <p className="text-xs text-center my-auto py-8" style={{ color: theme.subtext }}>
            No struggling characters yet. Keep going!
          </p>
        ) : (
          <div className="space-y-2.5">
            {strugglingList.map((item) => (
              <div
                key={item.char}
                className="rounded-xl border py-2 px-3 text-center"
                style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}
              >
                <div className="text-2xl font-bold" style={{ color: theme.fg }}>
                  {item.char}
                </div>
                <div className="text-xs font-semibold tabular-nums" style={{ color: theme.yellow }}>
                  {item.romaji} ({item.avg.toFixed(1)}s)
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
};

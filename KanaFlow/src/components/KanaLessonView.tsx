import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { MNEMONICS, STAGES } from '../data';
import { shuffleArray } from '../utils/profile';
import { TransitionCard } from './TransitionCard';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile } from '../types';

interface KanaLessonViewProps {
  stageIdx: number;
  profile: UserProfile;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
  onBack: () => void;
  onGoSpeedDrill: (stageIdx: number) => void;
}

type LessonPhase =
  | 'cards'
  | 'mini_quiz'
  | 'mini_passed'
  | 'speed30'
  | 'speed30_eval'
  | 'stage_complete';

export const KanaLessonView: React.FC<KanaLessonViewProps> = ({
  stageIdx,
  profile,
  theme,
  onUpdateProfile,
  onPlaySound,
  onToast,
  onBack,
  onGoSpeedDrill,
}) => {
  const stage = STAGES[stageIdx];
  const chunks = useMemo(() => {
    const entries = Object.entries(stage.chars);
    const result: [string, string][][] = [];
    for (let i = 0; i < entries.length; i += 5) {
      result.push(entries.slice(i, i + 5));
    }
    return result;
  }, [stage]);

  const initialChunk = (() => {
    const saved = profile.lesson_progress[String(stageIdx)] ?? 0;
    return saved >= chunks.length ? 0 : saved;
  })();

  const [chunkIdx, setChunkIdx] = useState(initialChunk);
  const [cardIdx, setCardIdx] = useState(0);
  const [phase, setPhase] = useState<LessonPhase>('cards');

  // Mini Quiz queue
  const [miniQueue, setMiniQueue] = useState<[string, string][]>([]);
  const [miniOpts, setMiniOpts] = useState<string[]>([]);

  // 30-question speed check
  const [s30Count, setS30Count] = useState(0);
  const [s30Errors, setS30Errors] = useState(0);
  const [s30Char, setS30Char] = useState('');
  const [s30Opts, setS30Opts] = useState<string[]>([]);
  const [s30Feedback, setS30Feedback] = useState<{ text: string; color: string }>({
    text: 'Press keys 1-4 or click an answer',
    color: theme.subtext,
  });
  const [unlockedNextTitle, setUnlockedNextTitle] = useState<string | null>(null);

  const currentChunk = chunks[chunkIdx] ?? [];

  const buildMiniOptions = useCallback(
    (charTuple: [string, string], chunk: [string, string][]) => {
      const correct = charTuple[1];
      const others = Array.from(new Set(chunk.map(([, r]) => r))).filter((r) => r !== correct);
      const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
      return shuffleArray([...picks, correct]);
    },
    []
  );

  const startMiniQuiz = () => {
    onPlaySound('click');
    const q = shuffleArray(currentChunk);
    setMiniQueue(q);
    if (q.length > 0) {
      setMiniOpts(buildMiniOptions(q[0], currentChunk));
    }
    setPhase('mini_quiz');
  };

  const handleMiniAnswer = (picked: string) => {
    if (miniQueue.length === 0) return;
    const [ch, correct] = miniQueue[0];
    let nextQueue: [string, string][];
    if (picked === correct) {
      onPlaySound('correct');
      nextQueue = miniQueue.slice(1);
    } else {
      onPlaySound('wrong');
      onToast(`Wrong! '${ch}' is '${correct}'. Try again.`, 'red');
      nextQueue = [...miniQueue.slice(1), miniQueue[0]];
    }
    setMiniQueue(nextQueue);
    if (nextQueue.length === 0) {
      setPhase('mini_passed');
    } else {
      setMiniOpts(buildMiniOptions(nextQueue[0], currentChunk));
    }
  };

  const setupNextS30Question = useCallback(
    (prevChar: string, chunk: [string, string][]) => {
      const chars = chunk.map(([c]) => c);
      let chosen = chars[Math.floor(Math.random() * chars.length)];
      if (chars.length > 1) {
        while (chosen === prevChar) {
          chosen = chars[Math.floor(Math.random() * chars.length)];
        }
      }
      const map = Object.fromEntries(chunk);
      const correct = map[chosen];
      const others = Array.from(new Set(Object.values(map))).filter((r) => r !== correct);
      const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
      setS30Char(chosen);
      setS30Opts(shuffleArray([...picks, correct]));
    },
    []
  );

  const startSpeed30 = () => {
    onPlaySound('click');
    setS30Count(1);
    setS30Errors(0);
    setS30Feedback({ text: 'Press keys 1-4 or click an answer', color: theme.subtext });
    setupNextS30Question('', currentChunk);
    setPhase('speed30');
  };

  const handleS30Answer = useCallback(
    (idx: number) => {
      if (phase !== 'speed30' || idx >= s30Opts.length) return;
      const picked = s30Opts[idx];
      const map = Object.fromEntries(currentChunk);
      const correct = map[s30Char];

      let nextErrs = s30Errors;
      if (picked === correct) {
        onPlaySound('correct');
        setS30Feedback({ text: 'Correct! ✓', color: theme.green });
      } else {
        onPlaySound('wrong');
        nextErrs += 1;
        setS30Errors(nextErrs);
        setS30Feedback({ text: `Wrong! '${s30Char}' is '${correct}'`, color: theme.red });
      }

      if (s30Count >= 30) {
        setPhase('speed30_eval');
      } else {
        setS30Count((c) => c + 1);
        setupNextS30Question(s30Char, currentChunk);
      }
    },
    [phase, s30Opts, currentChunk, s30Char, s30Errors, s30Count, onPlaySound, theme, setupNextS30Question]
  );

  useEffect(() => {
    if (phase !== 'speed30') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleS30Answer(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleS30Answer]);

  const completeChunk = () => {
    onPlaySound('click');
    const chunkChars = currentChunk.map(([ch]) => ch);
    const isLastChunk = chunkIdx + 1 >= chunks.length;
    const nextStageIdx = stageIdx + 1;
    let newlyUnlocked: string | null = null;

    onUpdateProfile((prev) => {
      const learned = Array.from(new Set([...prev.learned_chars, ...chunkChars]));
      const lessonProgress = { ...prev.lesson_progress };
      const unlocked = [...prev.unlocked_stages];

      if (!isLastChunk) {
        lessonProgress[String(stageIdx)] = chunkIdx + 1;
      } else {
        lessonProgress[String(stageIdx)] = 0;
        if (nextStageIdx < STAGES.length && !unlocked.includes(nextStageIdx)) {
          unlocked.push(nextStageIdx);
          newlyUnlocked = STAGES[nextStageIdx].title;
        }
      }

      return {
        ...prev,
        learned_chars: learned,
        lesson_progress: lessonProgress,
        unlocked_stages: unlocked.sort((a, b) => a - b),
      };
    });

    if (!isLastChunk) {
      setChunkIdx(chunkIdx + 1);
      setCardIdx(0);
      setPhase('cards');
    } else {
      setUnlockedNextTitle(newlyUnlocked);
      setPhase('stage_complete');
    }
  };

  if (phase === 'cards') {
    const [char, romaji] = currentChunk[cardIdx];
    const hint = MNEMONICS[char] ?? 'Focus on the stroke shape and sound association.';
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div className="text-sm font-semibold tabular-nums mb-3" style={{ color: theme.subtext }}>
          Part {chunkIdx + 1}/{chunks.length} · Character {cardIdx + 1} of {currentChunk.length}
        </div>

        <div
          className="w-full max-w-md rounded-2xl border px-8 py-8 text-center shadow-sm"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="text-[100px] leading-none font-bold mb-3" style={{ color: theme.fg }}>
            {char}
          </div>
          <div className="text-xl font-bold mb-3" style={{ color: theme.accent }}>
            Pronunciation: {romaji}
          </div>
          <p className="text-sm italic" style={{ color: theme.yellow }}>
            Memory Tip: {hint}
          </p>
        </div>

        <div className="flex items-center gap-3 mt-6">
          {cardIdx > 0 && (
            <button
              type="button"
              onClick={() => {
                onPlaySound('click');
                setCardIdx((i) => i - 1);
              }}
              className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              ← Previous
            </button>
          )}

          {cardIdx + 1 < currentChunk.length ? (
            <button
              type="button"
              onClick={() => {
                onPlaySound('click');
                setCardIdx((i) => i + 1);
              }}
              className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.accent, color: '#ffffff' }}
            >
              Next Character →
            </button>
          ) : (
            <button
              type="button"
              onClick={startMiniQuiz}
              className="kf-btn text-base font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
            >
              Start Mini Quiz ✓
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'mini_quiz' && miniQueue.length > 0) {
    const [char] = miniQueue[0];
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div className="text-sm font-semibold tabular-nums mb-2" style={{ color: theme.accent }}>
          Mini Quiz (Part {chunkIdx + 1}/{chunks.length}) · Remaining: {miniQueue.length}
        </div>

        <div className="text-[100px] leading-none font-bold my-4" style={{ color: theme.fg }}>
          {char}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3 w-full max-w-sm">
          {miniOpts.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleMiniAnswer(opt)}
              className="kf-btn text-lg font-bold py-4 px-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.btn_fg }}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'mini_passed') {
    return (
      <TransitionCard
        theme={theme}
        title="Mini Quiz Passed! 🎯"
        subtitle={"Great job! Now complete a quick 30-question Speed Check\nusing these 5 characters."}
        btnText="Start 30-Question Speed Check ▶"
        onPrimary={startSpeed30}
        accentKey="green"
      />
    );
  }

  if (phase === 'speed30') {
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div
          className="px-5 py-2 rounded-xl border text-sm font-semibold tabular-nums mb-4"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
        >
          30-Question Speed Check · Question {s30Count} / 30 · Mistakes: {s30Errors}
        </div>

        <div className="text-[105px] leading-none font-bold my-3" style={{ color: theme.fg }}>
          {s30Char}
        </div>

        <div className="text-sm font-semibold my-2" style={{ color: s30Feedback.color }}>
          {s30Feedback.text}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3 w-full max-w-md">
          {s30Opts.map((opt, idx) => (
            <button
              key={`${opt}-${idx}`}
              type="button"
              onClick={() => handleS30Answer(idx)}
              className="kf-btn text-xl font-bold py-4 px-4 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.btn_fg }}
            >
              <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
              {opt}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (phase === 'speed30_eval') {
    if (s30Errors >= 4) {
      return (
        <TransitionCard
          theme={theme}
          title="Review Needed! 🔄"
          subtitle={`You made ${s30Errors} mistakes out of 30.\nLet's quickly review these 5 characters one more time!`}
          btnText="Review Characters Again →"
          onPrimary={() => {
            setCardIdx(0);
            setPhase('cards');
          }}
          accentKey="red"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startSpeed30 }}
        />
      );
    }

    if (s30Errors === 3) {
      return (
        <TransitionCard
          theme={theme}
          title="Are You Sure You Want to Continue? ⚠️"
          subtitle={"You made 3 mistakes out of 30.\nWe recommend doing 30 questions once more, or you can continue."}
          btnText="Continue Anyway →"
          onPrimary={completeChunk}
          accentKey="yellow"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startSpeed30 }}
        />
      );
    }

    if (s30Errors === 2) {
      return (
        <TransitionCard
          theme={theme}
          title="Repeat Recommended 🔄"
          subtitle={"You made 2 mistakes out of 30.\nOne more 30-question round will make these characters effortless!"}
          btnText="Continue to Next Part →"
          onPrimary={completeChunk}
          accentKey="yellow"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startSpeed30 }}
        />
      );
    }

    const title = s30Errors === 0 ? 'Part Mastered! 🌟' : 'Good Job! 👍';
    const msg = s30Errors === 0
      ? 'Flawless 30/30! Zero mistakes!'
      : 'Great work! Only 1 mistake out of 30.';

    return (
      <TransitionCard
        theme={theme}
        title={title}
        subtitle={`${msg}\nYour percentage has been updated.`}
        btnText="Continue →"
        onPrimary={completeChunk}
        accentKey="green"
        extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startSpeed30 }}
      />
    );
  }

  const completeSub =
    'You completed all parts of this stage!\nNext, mark any characters you want extra practice on.' +
    (unlockedNextTitle ? `\n\n🔓 '${unlockedNextTitle}' is now UNLOCKED!` : '');

  return (
    <TransitionCard
      theme={theme}
      title="Stage Lesson Complete! 🎉"
      subtitle={completeSub}
      btnText="Proceed to Speed Drill Setup ▶"
      onPrimary={() => onGoSpeedDrill(stageIdx)}
      accentKey="green"
      extraBtn={{ label: 'Back to Menu', onClick: onBack }}
    />
  );
};

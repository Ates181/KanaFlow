import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { romajiToFuri } from '../constants/themes';
import { N5_KANJI_STAGES } from '../data';
import { shuffleArray } from '../utils/profile';
import { TransitionCard } from './TransitionCard';
import type { SoundKind } from '../utils/audio';
import type { KanjiItem, ThemePalette, UserProfile } from '../types';

interface KanjiLessonViewProps {
  stageIdx: number;
  profile: UserProfile;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
  onBack: () => void;
  onStartDrill: (stageIdx: number) => void;
}

type KanjiPhase = 'cards' | 'mini' | 'mini_passed' | 'k30' | 'k30_eval' | 'stage_complete';

export const KanjiLessonView: React.FC<KanjiLessonViewProps> = ({
  stageIdx,
  profile,
  theme,
  onUpdateProfile,
  onPlaySound,
  onToast,
  onBack,
  onStartDrill,
}) => {
  const stage = N5_KANJI_STAGES[stageIdx];
  const chunks = useMemo(() => {
    const out: KanjiItem[][] = [];
    for (let i = 0; i < stage.items.length; i += 5) {
      out.push(stage.items.slice(i, i + 5));
    }
    return out;
  }, [stage.items]);

  const initialChunk = (() => {
    const saved = profile.kanji_progress[String(stageIdx)] ?? 0;
    return saved >= chunks.length ? 0 : saved;
  })();

  const [chunkIdx, setChunkIdx] = useState(initialChunk);
  const [cardIdx, setCardIdx] = useState(0);
  const [phase, setPhase] = useState<KanjiPhase>('cards');

  const [miniQueue, setMiniQueue] = useState<KanjiItem[]>([]);
  const [miniOpts, setMiniOpts] = useState<string[]>([]);

  const [k30Count, setK30Count] = useState(0);
  const [k30Errors, setK30Errors] = useState(0);
  const [k30Item, setK30Item] = useState<KanjiItem | null>(null);
  const [k30Opts, setK30Opts] = useState<string[]>([]);
  const [k30Fb, setK30Fb] = useState<{ text: string; color: string }>({
    text: 'Press keys 1-4 or click an answer',
    color: theme.subtext,
  });

  const currentChunk = chunks[chunkIdx] ?? [];

  const buildMiniOptions = useCallback((target: KanjiItem, chunk: KanjiItem[]) => {
    const correct = `${target.romaji} (${target.meaning})`;
    const others = chunk
      .filter((x) => x.kanji !== target.kanji)
      .map((x) => `${x.romaji} (${x.meaning})`);
    const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
    return shuffleArray([...picks, correct]);
  }, []);

  const startMiniCheck = () => {
    onPlaySound('click');
    const q = shuffleArray(currentChunk);
    setMiniQueue(q);
    if (q.length > 0) {
      setMiniOpts(buildMiniOptions(q[0], currentChunk));
    }
    setPhase('mini');
  };

  const handleMiniAnswer = (pick: string) => {
    if (miniQueue.length === 0) return;
    const item = miniQueue[0];
    const correct = `${item.romaji} (${item.meaning})`;
    let nextQ: KanjiItem[];
    if (pick === correct) {
      onPlaySound('correct');
      nextQ = miniQueue.slice(1);
    } else {
      onPlaySound('wrong');
      onToast(`Wrong! ${item.kanji} = ${correct}`, 'red');
      nextQ = [...miniQueue.slice(1), item];
    }
    setMiniQueue(nextQ);
    if (nextQ.length === 0) {
      setPhase('mini_passed');
    } else {
      setMiniOpts(buildMiniOptions(nextQ[0], currentChunk));
    }
  };

  const setupNextK30 = useCallback((prevKanji: string, chunk: KanjiItem[]) => {
    let chosen = chunk[Math.floor(Math.random() * chunk.length)];
    if (chunk.length > 1) {
      while (chosen.kanji === prevKanji) {
        chosen = chunk[Math.floor(Math.random() * chunk.length)];
      }
    }
    const correct = `${chosen.romaji} (${chosen.meaning})`;
    const others = chunk
      .filter((x) => x.kanji !== chosen.kanji)
      .map((x) => `${x.romaji} (${x.meaning})`);
    const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
    setK30Item(chosen);
    setK30Opts(shuffleArray([...picks, correct]));
  }, []);

  const startK30Check = () => {
    onPlaySound('click');
    setK30Count(1);
    setK30Errors(0);
    setK30Fb({ text: 'Press keys 1-4 or click an answer', color: theme.subtext });
    setupNextK30('', currentChunk);
    setPhase('k30');
  };

  const handleK30Answer = useCallback(
    (idx: number) => {
      if (phase !== 'k30' || !k30Item || idx >= k30Opts.length) return;
      const picked = k30Opts[idx];
      const correct = `${k30Item.romaji} (${k30Item.meaning})`;

      if (picked === correct) {
        onPlaySound('correct');
        setK30Fb({ text: 'Correct! ✓', color: theme.green });
      } else {
        onPlaySound('wrong');
        setK30Errors((e) => e + 1);
        setK30Fb({ text: `Wrong! ${k30Item.kanji} is ${correct}`, color: theme.red });
      }

      if (k30Count >= 30) {
        setPhase('k30_eval');
      } else {
        setK30Count((c) => c + 1);
        setupNextK30(k30Item.kanji, currentChunk);
      }
    },
    [phase, k30Item, k30Opts, k30Count, onPlaySound, theme, setupNextK30, currentChunk]
  );

  useEffect(() => {
    if (phase !== 'k30') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleK30Answer(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleK30Answer]);

  const completeChunk = () => {
    onPlaySound('click');
    const chunkKanjis = currentChunk.map((it) => it.kanji);
    const isLast = chunkIdx + 1 >= chunks.length;

    onUpdateProfile((prev) => {
      const mastered = Array.from(new Set([...prev.kanji_mastered, ...chunkKanjis]));
      const kProg = { ...prev.kanji_progress };
      kProg[String(stageIdx)] = isLast ? 0 : chunkIdx + 1;
      return {
        ...prev,
        kanji_mastered: mastered,
        kanji_progress: kProg,
      };
    });

    if (!isLast) {
      setChunkIdx(chunkIdx + 1);
      setCardIdx(0);
      setPhase('cards');
    } else {
      setPhase('stage_complete');
    }
  };

  if (phase === 'cards') {
    const item = currentChunk[cardIdx];
    const furiReading = romajiToFuri(item.romaji);
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div className="text-sm font-semibold tabular-nums mb-3" style={{ color: theme.subtext }}>
          Kanji Part {chunkIdx + 1}/{chunks.length} · Kanji {cardIdx + 1} of {currentChunk.length}
        </div>

        <div
          className="w-full max-w-md rounded-2xl border px-8 py-7 text-center shadow-sm"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="text-base font-bold mb-1" style={{ color: theme.accent }}>
            {furiReading}
          </div>
          <div className="text-[95px] leading-none font-bold my-2" style={{ color: theme.fg }}>
            {item.kanji}
          </div>
          <div className="text-base font-bold mb-3" style={{ color: theme.purple }}>
            {item.romaji} · Meaning: {item.meaning.toUpperCase()}
          </div>
          <p className="text-sm italic" style={{ color: theme.yellow }}>
            {item.hint}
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
              style={{ backgroundColor: theme.purple, color: '#1e1e2e' }}
            >
              Next Kanji →
            </button>
          ) : (
            <button
              type="button"
              onClick={startMiniCheck}
              className="kf-btn text-base font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
            >
              Mini Kanji Check ✓
            </button>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'mini' && miniQueue.length > 0) {
    const item = miniQueue[0];
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div className="text-sm font-semibold tabular-nums mb-2" style={{ color: theme.purple }}>
          Mini Check (Part {chunkIdx + 1}/{chunks.length}) · Remaining: {miniQueue.length}
        </div>
        <div className="text-[100px] leading-none font-bold my-4" style={{ color: theme.fg }}>
          {item.kanji}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 w-full max-w-xl">
          {miniOpts.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => handleMiniAnswer(opt)}
              className="kf-btn text-base font-bold py-4 px-4 rounded-xl border cursor-pointer"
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
        title="Mini Kanji Check Passed! 🎯"
        subtitle={"Now complete a 30-question Speed Check on these 5 Kanji\nto lock them into your reflex memory!"}
        btnText="Start 30-Question Kanji Check ▶"
        onPrimary={startK30Check}
        accentKey="purple"
      />
    );
  }

  if (phase === 'k30' && k30Item) {
    return (
      <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
        <div
          className="px-5 py-2 rounded-xl border text-xs font-semibold tabular-nums mb-4"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.purple }}
        >
          30-Question Kanji Check · Question {k30Count} / 30 · Mistakes: {k30Errors}
        </div>

        <div className="text-[105px] leading-none font-bold my-3" style={{ color: theme.fg }}>
          {k30Item.kanji}
        </div>

        <div className="text-sm font-semibold my-2" style={{ color: k30Fb.color }}>
          {k30Fb.text}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 w-full max-w-xl">
          {k30Opts.map((opt, idx) => (
            <button
              key={`${opt}-${idx}`}
              type="button"
              onClick={() => handleK30Answer(idx)}
              className="kf-btn text-base font-bold py-4 px-4 rounded-xl border cursor-pointer"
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

  if (phase === 'k30_eval') {
    if (k30Errors >= 4) {
      return (
        <TransitionCard
          theme={theme}
          title="Review Needed! 🔄"
          subtitle={`You made ${k30Errors} mistakes out of 30.\nLet's review these 5 Kanji again before moving on!`}
          btnText="Review Kanji Cards →"
          onPrimary={() => {
            setCardIdx(0);
            setPhase('cards');
          }}
          accentKey="red"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startK30Check }}
        />
      );
    }

    if (k30Errors === 3) {
      return (
        <TransitionCard
          theme={theme}
          title="Are You Sure You Want to Continue? ⚠️"
          subtitle={"You made 3 mistakes out of 30.\nWe recommend practicing 30 questions once more, or you can continue."}
          btnText="Continue Anyway →"
          onPrimary={completeChunk}
          accentKey="yellow"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startK30Check }}
        />
      );
    }

    if (k30Errors === 2) {
      return (
        <TransitionCard
          theme={theme}
          title="Repeat Recommended 🔄"
          subtitle={"You made 2 mistakes out of 30.\nDoing one more 30-question round will make these Kanji rock-solid!"}
          btnText="Continue to Next Part →"
          onPrimary={completeChunk}
          accentKey="yellow"
          extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startK30Check }}
        />
      );
    }

    const title = k30Errors === 0 ? 'Part Mastered! 🌟' : 'Good Job! 👍';
    const msg = k30Errors === 0
      ? 'Flawless 30/30! Zero mistakes!'
      : 'Great work! Only 1 mistake out of 30.';

    return (
      <TransitionCard
        theme={theme}
        title={title}
        subtitle={`${msg}\nYour N5 Kanji percentage has been updated.`}
        btnText="Continue →"
        onPrimary={completeChunk}
        accentKey="green"
        extraBtn={{ label: 'Practice 30 Questions Again ↻', onClick: startK30Check }}
      />
    );
  }

  return (
    <TransitionCard
      theme={theme}
      title="All Kanji Parts Complete! 🎉"
      subtitle={"You've mastered all Kanji in this stage.\nReady for the timed Kanji Speed Drill?"}
      btnText="Start Kanji Speed Drill ⚡"
      onPrimary={() => onStartDrill(stageIdx)}
      accentKey="green"
      extraBtn={{ label: 'Back to Menu', onClick: onBack }}
    />
  );
};

interface KanjiDrillViewProps {
  stageIdx: number;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
}

export const KanjiDrillView: React.FC<KanjiDrillViewProps> = ({
  stageIdx,
  theme,
  onUpdateProfile,
  onPlaySound,
}) => {
  const pool = N5_KANJI_STAGES[stageIdx].items;
  const [currItem, setCurrItem] = useState<KanjiItem | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [times, setTimes] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; color: string }>({
    text: 'Select reading & meaning as fast as you can (Keys 1-4)',
    color: theme.subtext,
  });

  const lastKanjiRef = useRef<string>('');
  const startTimeRef = useRef<number>(Date.now());

  const nextQuestion = useCallback(() => {
    let item = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      while (item.kanji === lastKanjiRef.current) {
        item = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    lastKanjiRef.current = item.kanji;
    const correct = `${item.romaji} (${item.meaning})`;
    const others = pool
      .filter((x) => x.kanji !== item.kanji)
      .map((x) => `${x.romaji} (${x.meaning})`);
    const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
    setCurrItem(item);
    setOptions(shuffleArray([...picks, correct]));
    startTimeRef.current = Date.now();
  }, [pool]);

  useEffect(() => {
    nextQuestion();
  }, [nextQuestion]);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (!currItem || idx >= options.length) return;
      const elapsed = Math.round(Math.min((Date.now() - startTimeRef.current) / 1000, 5.0) * 100) / 100;
      const picked = options[idx];
      const correct = `${currItem.romaji} (${currItem.meaning})`;

      if (picked === correct) {
        onPlaySound('correct');
        setTimes((prev) => [...prev, elapsed]);
        onUpdateProfile((prev) => {
          if (prev.kanji_mastered.includes(currItem.kanji)) return prev;
          return { ...prev, kanji_mastered: [...prev.kanji_mastered, currItem.kanji] };
        });
        setFeedback({ text: `Correct! (${elapsed.toFixed(2)}s) ✓`, color: theme.green });
      } else {
        onPlaySound('wrong');
        setTimes((prev) => [...prev, 5.0]);
        setFeedback({ text: `Wrong! ${currItem.kanji} is ${correct}`, color: theme.red });
      }

      nextQuestion();
    },
    [currItem, options, onPlaySound, onUpdateProfile, theme.green, theme.red, nextQuestion]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleAnswer]);

  const avgText =
    times.length > 0
      ? `Average Kanji Speed: ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2)}s (${times.length} answered)`
      : 'Average Speed: --';

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="text-base font-bold mb-2" style={{ color: theme.purple }}>
        JLPT N5 Kanji Timed Speed Drill
      </div>
      <div
        className="px-4 py-1.5 rounded-xl border text-xs font-semibold tabular-nums mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
      >
        {avgText}
      </div>

      {currItem && (
        <div className="text-[105px] leading-none font-bold my-3" style={{ color: theme.fg }}>
          {currItem.kanji}
        </div>
      )}

      <div className="text-sm font-semibold tabular-nums my-2 text-center" style={{ color: feedback.color }}>
        {feedback.text}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 w-full max-w-xl">
        {options.map((opt, idx) => (
          <button
            key={`${opt}-${idx}`}
            type="button"
            onClick={() => handleAnswer(idx)}
            className="kf-btn text-base font-bold py-4 px-4 rounded-xl border cursor-pointer"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.btn_fg }}
          >
            <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
};

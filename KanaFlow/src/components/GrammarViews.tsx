import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { N5_GRAMMAR_QUIZ, N5_GRAMMAR_STAGES } from '../data';
import { shuffleArray } from '../utils/profile';
import { FuriganaText } from './FuriganaText';
import { TransitionCard } from './TransitionCard';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile } from '../types';

interface GrammarLessonViewProps {
  stageIdx: number;
  profile: UserProfile;
  theme: ThemePalette;
  onToggleFurigana: () => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onStartQuiz: () => void;
  onBack: () => void;
}

export const GrammarLessonView: React.FC<GrammarLessonViewProps> = ({
  stageIdx,
  profile,
  theme,
  onToggleFurigana,
  onUpdateProfile,
  onPlaySound,
  onStartQuiz,
  onBack,
}) => {
  const stage = N5_GRAMMAR_STAGES[stageIdx];
  const [itemIdx, setItemIdx] = useState(0);
  const [done, setDone] = useState(false);

  const item = stage.items[itemIdx];

  const handleCompleteStage = () => {
    onPlaySound('click');
    onUpdateProfile((prev) => ({
      ...prev,
      grammar_progress: {
        ...prev.grammar_progress,
        [String(stageIdx)]: stage.items.length,
      },
    }));
    setDone(true);
  };

  if (done) {
    return (
      <TransitionCard
        theme={theme}
        title="Grammar Stage Completed! 🎉"
        subtitle={`You reviewed all patterns in ${stage.title}.\nReady to test your skills on the JLPT N5 Particle & Grammar Exam Quiz?`}
        btnText="Start Exam Quiz 🎯"
        onPrimary={onStartQuiz}
        accentKey="green"
        extraBtn={{ label: 'Back to Menu', onClick: onBack }}
      />
    );
  }

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
        <span className="text-base font-bold tabular-nums" style={{ color: theme.accent }}>
          {stage.title} ({itemIdx + 1} / {stage.items.length})
        </span>
        <button
          type="button"
          onClick={onToggleFurigana}
          className="kf-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border cursor-pointer"
          style={{
            backgroundColor: profile.furigana ? theme.accent : theme.btn_bg,
            borderColor: theme.border,
            color: profile.furigana ? '#ffffff' : theme.fg,
          }}
        >
          Furigana: {profile.furigana ? 'ON' : 'OFF'}
        </button>
      </div>

      <div
        className="w-full max-w-3xl rounded-2xl border px-8 py-6 shadow-sm"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="text-2xl font-bold mb-1" style={{ color: theme.green }}>
          {item.pattern}
        </div>
        <div className="text-base font-bold mb-3" style={{ color: theme.purple }}>
          {item.title}
        </div>
        <p className="text-sm leading-relaxed mb-4" style={{ color: theme.fg }}>
          {item.explanation}
        </p>

        <div className="h-[1px] my-3" style={{ backgroundColor: theme.border }} />

        <div className="text-xs font-semibold mb-1" style={{ color: theme.subtext }}>
          Example:
        </div>
        <FuriganaText
          lines={[item.example_jp]}
          theme={theme}
          showFurigana={profile.furigana}
          fontSize="md"
          align="left"
        />
        <div className="text-sm font-semibold mt-2 mb-3" style={{ color: theme.accent }}>
          {item.example_romaji} — {item.example_en}
        </div>
        <div className="text-sm font-semibold" style={{ color: theme.yellow }}>
          Exam Tip: {item.tip}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-5">
        {itemIdx > 0 && (
          <button
            type="button"
            onClick={() => {
              onPlaySound('click');
              setItemIdx((i) => i - 1);
            }}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl border cursor-pointer"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
          >
            ← Previous
          </button>
        )}

        {itemIdx + 1 < stage.items.length ? (
          <button
            type="button"
            onClick={() => {
              onPlaySound('click');
              setItemIdx((i) => i + 1);
            }}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Next Rule →
          </button>
        ) : (
          <button
            type="button"
            onClick={handleCompleteStage}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Complete Grammar Stage &amp; Practice Quiz ▶
          </button>
        )}
      </div>
    </div>
  );
};

interface GrammarQuizViewProps {
  profile: UserProfile;
  theme: ThemePalette;
  onToggleFurigana: () => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const GrammarQuizView: React.FC<GrammarQuizViewProps> = ({
  profile,
  theme,
  onToggleFurigana,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [pool, setPool] = useState(() =>
    shuffleArray(N5_GRAMMAR_QUIZ.map((item, origIdx) => ({ item, origIdx })))
  );
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const currentEntry = pool[qIdx];

  const currentOptions = useMemo(() => {
    if (!currentEntry) return [];
    return shuffleArray(currentEntry.item.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, pool]);

  const restartQuiz = () => {
    onPlaySound('click');
    setPool(shuffleArray(N5_GRAMMAR_QUIZ.map((item, origIdx) => ({ item, origIdx }))));
    setQIdx(0);
    setScore(0);
    setAnswered(false);
    setPicked(null);
    setFinished(false);
  };

  const handleAnswer = useCallback(
    (idx: number) => {
      if (answered || !currentEntry || idx >= currentOptions.length) return;
      const choice = currentOptions[idx];
      setPicked(choice);
      setAnswered(true);

      if (choice === currentEntry.item.answer) {
        onPlaySound('correct');
        setScore((s) => s + 1);
        onUpdateProfile((prev) => {
          if (prev.grammar_mastered.includes(currentEntry.origIdx)) return prev;
          return {
            ...prev,
            grammar_mastered: [...prev.grammar_mastered, currentEntry.origIdx],
          };
        });
      } else {
        onPlaySound('wrong');
      }
    },
    [answered, currentEntry, currentOptions, onPlaySound, onUpdateProfile]
  );

  const handleNext = useCallback(() => {
    if (!answered) return;
    onPlaySound('click');
    if (qIdx + 1 < pool.length) {
      setQIdx((i) => i + 1);
      setAnswered(false);
      setPicked(null);
    } else {
      setFinished(true);
    }
  }, [answered, onPlaySound, qIdx, pool.length]);

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1);
      } else if (answered && e.key === 'Enter') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, answered, handleAnswer, handleNext]);

  if (finished) {
    const pct = pool.length ? Math.floor((score / pool.length) * 100) : 0;
    return (
      <TransitionCard
        theme={theme}
        title="Grammar Exam Quiz Complete! 🎉"
        subtitle={`You scored ${score} / ${pool.length} (${pct}%) on the JLPT N5 Grammar & Particles Exam Quiz!`}
        btnText="Practice Again ↻"
        onPrimary={restartQuiz}
        accentKey={pct >= 80 ? 'green' : 'yellow'}
        extraBtn={{ label: 'Back to Menu', onClick: onBack }}
      />
    );
  }

  const qItem = currentEntry.item;
  const isOk = picked === qItem.answer;

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
        <div
          className="px-4 py-2 rounded-xl border text-xs font-semibold tabular-nums"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
        >
          JLPT N5 Grammar &amp; Particle Quiz · Question {qIdx + 1} / {pool.length} · Score {score}
        </div>
        <button
          type="button"
          onClick={onToggleFurigana}
          className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
          style={{
            backgroundColor: profile.furigana ? theme.accent : theme.btn_bg,
            borderColor: theme.border,
            color: profile.furigana ? '#ffffff' : theme.fg,
          }}
        >
          Furigana: {profile.furigana ? 'ON' : 'OFF'}
        </button>
      </div>

      <div
        className="w-full max-w-3xl rounded-2xl border px-8 py-6 text-center shadow-sm mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <FuriganaText
          lines={[qItem.jp]}
          theme={theme}
          showFurigana={profile.furigana}
          fontSize="lg"
          align="center"
        />
        <div className="text-sm italic mt-2" style={{ color: theme.subtext }}>
          Meaning: {qItem.en}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {currentOptions.map((opt, idx) => {
          let bg = theme.btn_bg;
          let fg = theme.btn_fg;
          if (answered) {
            if (opt === qItem.answer) {
              bg = theme.green;
              fg = '#1e1e2e';
            } else if (opt === picked) {
              bg = theme.red;
              fg = '#ffffff';
            }
          }
          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              disabled={answered}
              onClick={() => handleAnswer(idx)}
              className="kf-btn text-base font-bold py-4 px-4 rounded-xl border cursor-pointer disabled:cursor-default"
              style={{ backgroundColor: bg, borderColor: theme.border, color: fg }}
            >
              <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      {!answered ? (
        <div className="text-xs mt-4" style={{ color: theme.subtext }}>
          Press keys 1–4 or click the word that fits （　）
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-3 max-w-2xl w-full">
          <div
            className="w-full rounded-xl border px-5 py-3 text-sm font-semibold text-center"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: isOk ? theme.green : theme.red,
            }}
          >
            {isOk ? 'Correct!' : `Answer: ${qItem.answer}`} — {qItem.explain}
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            {qIdx + 1 < pool.length ? 'Next Question (Enter)' : 'See Final Score'}
          </button>
        </div>
      )}
    </div>
  );
};

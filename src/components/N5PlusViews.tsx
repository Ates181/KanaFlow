import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Clock, RefreshCw, Sparkles } from 'lucide-react';
import {
  N5_CONJUGATION_QUESTIONS,
  N5_COUNTER_LESSONS,
  N5_COUNTER_QUIZ,
  N5_GRAMMAR_QUIZ,
  N5_JUKUGO_ITEMS,
  N5_KANJI_STAGES,
  N5_PASSAGES,
  N5_VOCABULARY,
} from '../data';
import { shuffleArray } from '../utils/profile';
import { FuriganaText } from './FuriganaText';
import { TransitionCard } from './TransitionCard';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile } from '../types';

/* -------------------------------------------------------------------------- */
/* 1. Verb & Adjective Conjugation Trainer                                     */
/* -------------------------------------------------------------------------- */

interface ConjugationDrillViewProps {
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const ConjugationDrillView: React.FC<ConjugationDrillViewProps> = ({
  theme,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [pool, setPool] = useState(() =>
    shuffleArray(N5_CONJUGATION_QUESTIONS.map((item, origIdx) => ({ item, origIdx })))
  );
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const current = pool[qIdx];

  const options = useMemo(() => {
    if (!current) return [];
    return shuffleArray(current.item.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, pool]);

  const restart = () => {
    onPlaySound('click');
    setPool(shuffleArray(N5_CONJUGATION_QUESTIONS.map((item, origIdx) => ({ item, origIdx }))));
    setQIdx(0);
    setScore(0);
    setAnswered(false);
    setPicked(null);
    setFinished(false);
  };

  const handleAnswer = useCallback(
    (idx: number) => {
      if (answered || !current || idx >= options.length) return;
      const choice = options[idx];
      setPicked(choice);
      setAnswered(true);

      if (choice === current.item.answer) {
        onPlaySound('correct');
        setScore((s) => s + 1);
        onUpdateProfile((prev) => {
          if (prev.conjugation_mastered.includes(current.origIdx)) return prev;
          return {
            ...prev,
            conjugation_mastered: [...prev.conjugation_mastered, current.origIdx],
          };
        });
      } else {
        onPlaySound('wrong');
      }
    },
    [answered, current, options, onPlaySound, onUpdateProfile]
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
    const pct = pool.length ? Math.round((score / pool.length) * 100) : 0;
    return (
      <TransitionCard
        theme={theme}
        title="Conjugation Drill Complete!"
        subtitle={`You scored ${score} / ${pool.length} (${pct}%) on JLPT N5 Verb & Adjective Conjugations.`}
        btnText="Practice Again"
        onPrimary={restart}
        accentKey={pct >= 80 ? 'green' : 'yellow'}
        extraBtn={{ label: 'Back to Menu', onClick: onBack }}
      />
    );
  }

  const qItem = current.item;
  const isOk = picked === qItem.answer;

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div
        className="px-4 py-2 rounded-xl border text-xs font-semibold tabular-nums mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
      >
        N5 Conjugation Trainer · Question {qIdx + 1} / {pool.length} · Score {score}
      </div>

      <div
        className="w-full max-w-2xl rounded-2xl border px-8 py-6 text-center shadow-sm mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="text-xs font-semibold mb-1" style={{ color: theme.purple }}>
          {qItem.targetForm}
        </div>
        <div className="text-5xl font-bold my-2" style={{ color: theme.fg }}>
          {qItem.base}
        </div>
        <div className="text-sm font-medium mb-3" style={{ color: theme.subtext }}>
          {qItem.reading} · {qItem.meaning}
        </div>
        <div className="text-base font-semibold" style={{ color: theme.fg }}>
          {qItem.prompt}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
        {options.map((opt, idx) => {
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
          Press keys 1–4 or click the matching conjugated form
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

/* -------------------------------------------------------------------------- */
/* 2. Numbers, Counters, Calendar Dates & Time Module                         */
/* -------------------------------------------------------------------------- */

interface CountersModuleViewProps {
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const CountersModuleView: React.FC<CountersModuleViewProps> = ({
  theme,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [subMode, setSubMode] = useState<'study' | 'quiz'>('study');
  const [lessonIdx, setLessonIdx] = useState(0);

  // Quiz state
  const [pool, setPool] = useState(() =>
    shuffleArray(N5_COUNTER_QUIZ.map((item, origIdx) => ({ item, origIdx })))
  );
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizDone, setQuizDone] = useState(false);

  const currentQ = pool[qIdx];
  const quizOptions = useMemo(() => {
    if (!currentQ) return [];
    return shuffleArray(currentQ.item.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, pool]);

  const startQuiz = () => {
    onPlaySound('click');
    setPool(shuffleArray(N5_COUNTER_QUIZ.map((item, origIdx) => ({ item, origIdx }))));
    setQIdx(0);
    setScore(0);
    setAnswered(false);
    setPicked(null);
    setQuizDone(false);
    setSubMode('quiz');
  };

  const handleQuizAnswer = useCallback(
    (idx: number) => {
      if (subMode !== 'quiz' || answered || !currentQ || idx >= quizOptions.length) return;
      const choice = quizOptions[idx];
      setPicked(choice);
      setAnswered(true);

      if (choice === currentQ.item.answer) {
        onPlaySound('correct');
        setScore((s) => s + 1);
        onUpdateProfile((prev) => {
          if (prev.counters_mastered.includes(currentQ.origIdx)) return prev;
          return { ...prev, counters_mastered: [...prev.counters_mastered, currentQ.origIdx] };
        });
      } else {
        onPlaySound('wrong');
      }
    },
    [subMode, answered, currentQ, quizOptions, onPlaySound, onUpdateProfile]
  );

  const handleQuizNext = useCallback(() => {
    if (!answered) return;
    onPlaySound('click');
    if (qIdx + 1 < pool.length) {
      setQIdx((i) => i + 1);
      setAnswered(false);
      setPicked(null);
    } else {
      setQuizDone(true);
    }
  }, [answered, onPlaySound, qIdx, pool.length]);

  useEffect(() => {
    if (subMode !== 'quiz' || quizDone) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        handleQuizAnswer(Number(e.key) - 1);
      } else if (answered && e.key === 'Enter') {
        handleQuizNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subMode, quizDone, answered, handleQuizAnswer, handleQuizNext]);

  if (subMode === 'quiz' && quizDone) {
    const pct = pool.length ? Math.round((score / pool.length) * 100) : 0;
    return (
      <TransitionCard
        theme={theme}
        title="Counters & Calendar Quiz Complete!"
        subtitle={`You scored ${score} / ${pool.length} (${pct}%) on Japanese Counters, Dates & Time.`}
        btnText="Retake Quiz"
        onPrimary={startQuiz}
        accentKey={pct >= 80 ? 'green' : 'yellow'}
        extraBtn={{ label: 'Review Charts', onClick: () => setSubMode('study') }}
      />
    );
  }

  const lesson = N5_COUNTER_LESSONS[lessonIdx];

  return (
    <div className="kf-view-enter flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold" style={{ color: theme.fg }}>
            Numbers, Counters, Dates &amp; Time
          </h2>
          <p className="text-xs" style={{ color: theme.subtext }}>
            Essential irregular readings tested on every JLPT N5 exam
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onPlaySound('click');
              setSubMode('study');
            }}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: subMode === 'study' ? theme.accent : theme.card,
              borderColor: theme.border,
              color: subMode === 'study' ? '#ffffff' : theme.fg,
            }}
          >
            Reference Charts
          </button>
          <button
            type="button"
            onClick={startQuiz}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: subMode === 'quiz' ? theme.green : theme.card,
              borderColor: theme.border,
              color: subMode === 'quiz' ? '#1e1e2e' : theme.fg,
            }}
          >
            Practice Quiz ({N5_COUNTER_QUIZ.length} Qs)
          </button>
        </div>
      </div>

      {subMode === 'study' ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-1.5">
            {N5_COUNTER_LESSONS.map((item, idx) => {
              const active = idx === lessonIdx;
              return (
                <button
                  key={item.category}
                  type="button"
                  onClick={() => {
                    onPlaySound('click');
                    setLessonIdx(idx);
                  }}
                  className="kf-btn text-xs font-semibold px-3 py-1.5 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accent : theme.card,
                    borderColor: theme.border,
                    color: active ? '#ffffff' : theme.subtext,
                  }}
                >
                  {idx + 1}. {item.category.split('(')[0].trim()}
                </button>
              );
            })}
          </div>

          <div
            className="rounded-2xl border p-6 shadow-sm"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div className="text-lg font-bold mb-1" style={{ color: theme.accent }}>
              {lesson.category}
            </div>
            <div className="text-sm font-semibold mb-2" style={{ color: theme.green }}>
              {lesson.counter}
            </div>
            <p className="text-sm mb-5 leading-relaxed" style={{ color: theme.subtext }}>
              {lesson.usage}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {lesson.examples.map((ex) => (
                <div
                  key={`${ex.num}-${ex.jp}`}
                  className="rounded-xl border px-3.5 py-2.5"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold tabular-nums" style={{ color: theme.accent }}>
                      {ex.num}
                    </span>
                    {ex.note && (
                      <span className="text-[11px] font-semibold" style={{ color: theme.yellow }}>
                        {ex.note}
                      </span>
                    )}
                  </div>
                  <div className="text-base font-bold mt-0.5" style={{ color: theme.fg }}>
                    {ex.jp}
                  </div>
                  <div className="text-xs" style={{ color: theme.subtext }}>
                    {ex.romaji}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onBack}
              className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              Back to Menu
            </button>
            <button
              type="button"
              onClick={startQuiz}
              className="kf-btn text-xs font-semibold px-5 py-2 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
            >
              Test Yourself in Quiz →
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div
            className="px-4 py-2 rounded-xl border text-xs font-semibold tabular-nums mb-4"
            style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
          >
            Question {qIdx + 1} / {pool.length} · Score {score}
          </div>

          <div
            className="w-full max-w-2xl rounded-2xl border px-7 py-6 text-center shadow-sm mb-4"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div className="text-2xl font-bold mb-2" style={{ color: theme.fg }}>
              {currentQ.item.q}
            </div>
            <div className="text-sm italic" style={{ color: theme.subtext }}>
              {currentQ.item.en}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl">
            {quizOptions.map((opt, idx) => {
              let bg = theme.btn_bg;
              let fg = theme.btn_fg;
              if (answered) {
                if (opt === currentQ.item.answer) {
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
                  onClick={() => handleQuizAnswer(idx)}
                  className="kf-btn text-base font-bold py-4 px-4 rounded-xl border cursor-pointer disabled:cursor-default"
                  style={{ backgroundColor: bg, borderColor: theme.border, color: fg }}
                >
                  <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-4 flex flex-col items-center gap-3 max-w-2xl w-full">
              <div
                className="w-full rounded-xl border px-5 py-3 text-sm font-semibold text-center"
                style={{
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  color: picked === currentQ.item.answer ? theme.green : theme.red,
                }}
              >
                {picked === currentQ.item.answer ? 'Correct!' : `Answer: ${currentQ.item.answer}`} —{' '}
                {currentQ.item.explain}
              </div>
              <button
                type="button"
                onClick={handleQuizNext}
                className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.accent, color: '#ffffff' }}
              >
                {qIdx + 1 < pool.length ? 'Next Question (Enter)' : 'Finish Quiz'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Kanji Compound Words (Jukugo) Practice                                  */
/* -------------------------------------------------------------------------- */

interface JukugoPracticeViewProps {
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const JukugoPracticeView: React.FC<JukugoPracticeViewProps> = ({
  theme,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards');
  const [cardIdx, setCardIdx] = useState(0);

  // Quiz state
  const [pool, setPool] = useState(() =>
    shuffleArray(N5_JUKUGO_ITEMS.map((item, origIdx) => ({ item, origIdx })))
  );
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const currentQ = pool[qIdx];
  const quizOptions = useMemo(() => {
    if (!currentQ) return [];
    const correct = `${currentQ.item.reading} (${currentQ.item.meaning})`;
    const others = N5_JUKUGO_ITEMS.filter((it) => it.word !== currentQ.item.word).map(
      (it) => `${it.reading} (${it.meaning})`
    );
    const distractors = shuffleArray(others).slice(0, 3);
    return shuffleArray([...distractors, correct]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qIdx, pool]);

  const startQuiz = () => {
    onPlaySound('click');
    setPool(shuffleArray(N5_JUKUGO_ITEMS.map((item, origIdx) => ({ item, origIdx }))));
    setQIdx(0);
    setScore(0);
    setAnswered(false);
    setPicked(null);
    setFinished(false);
    setMode('quiz');
  };

  const handleAnswer = useCallback(
    (idx: number) => {
      if (mode !== 'quiz' || answered || !currentQ || idx >= quizOptions.length) return;
      const choice = quizOptions[idx];
      const correct = `${currentQ.item.reading} (${currentQ.item.meaning})`;
      setPicked(choice);
      setAnswered(true);

      if (choice === correct) {
        onPlaySound('correct');
        setScore((s) => s + 1);
        onUpdateProfile((prev) => {
          if (prev.jukugo_mastered.includes(currentQ.origIdx)) return prev;
          return { ...prev, jukugo_mastered: [...prev.jukugo_mastered, currentQ.origIdx] };
        });
      } else {
        onPlaySound('wrong');
      }
    },
    [mode, answered, currentQ, quizOptions, onPlaySound, onUpdateProfile]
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
    if (mode !== 'quiz' || finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1);
      } else if (answered && e.key === 'Enter') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, finished, answered, handleAnswer, handleNext]);

  if (mode === 'quiz' && finished) {
    const pct = pool.length ? Math.round((score / pool.length) * 100) : 0;
    return (
      <TransitionCard
        theme={theme}
        title="Kanji Jukugo Quiz Complete!"
        subtitle={`You scored ${score} / ${pool.length} (${pct}%) on essential N5 Kanji compound words.`}
        btnText="Practice Quiz Again"
        onPrimary={startQuiz}
        accentKey={pct >= 80 ? 'green' : 'yellow'}
        extraBtn={{ label: 'Back to Menu', onClick: onBack }}
      />
    );
  }

  const cardItem = N5_JUKUGO_ITEMS[cardIdx];

  return (
    <div className="kf-view-enter flex-1 max-w-4xl w-full mx-auto p-6 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-bold" style={{ color: theme.fg }}>
            Kanji Compound Words (熟語 Jukugo)
          </h2>
          <p className="text-xs" style={{ color: theme.subtext }}>
            How N5 Kanji combine into everyday multi-kanji vocabulary
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onPlaySound('click');
              setMode('cards');
            }}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: mode === 'cards' ? theme.purple : theme.card,
              borderColor: theme.border,
              color: mode === 'cards' ? '#1e1e2e' : theme.fg,
            }}
          >
            Study Flashcards
          </button>
          <button
            type="button"
            onClick={startQuiz}
            className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: mode === 'quiz' ? theme.green : theme.card,
              borderColor: theme.border,
              color: mode === 'quiz' ? '#1e1e2e' : theme.fg,
            }}
          >
            Compound Quiz ({N5_JUKUGO_ITEMS.length})
          </button>
        </div>
      </div>

      {mode === 'cards' ? (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="text-xs font-semibold tabular-nums mb-3" style={{ color: theme.subtext }}>
            Compound {cardIdx + 1} / {N5_JUKUGO_ITEMS.length} · Focus: {cardItem.kanjiFocus}
          </div>
          <div
            className="w-full max-w-lg rounded-2xl border p-8 text-center shadow-sm"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div className="text-sm font-semibold mb-1" style={{ color: theme.accent }}>
              {cardItem.reading} ({cardItem.romaji})
            </div>
            <div className="text-6xl font-bold my-3" style={{ color: theme.fg }}>
              {cardItem.word}
            </div>
            <div className="text-lg font-bold mb-4" style={{ color: theme.purple }}>
              {cardItem.meaning}
            </div>
            <div className="h-[1px] my-4" style={{ backgroundColor: theme.border }} />
            <div className="text-base font-medium mb-1" style={{ color: theme.fg }}>
              {cardItem.exampleJp}
            </div>
            <div className="text-xs" style={{ color: theme.subtext }}>
              {cardItem.exampleEn}
            </div>
          </div>

          <div className="flex items-center gap-3 mt-5">
            <button
              type="button"
              disabled={cardIdx === 0}
              onClick={() => {
                onPlaySound('click');
                setCardIdx((i) => Math.max(0, i - 1));
              }}
              className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl border cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              Previous
            </button>
            {cardIdx + 1 < N5_JUKUGO_ITEMS.length ? (
              <button
                type="button"
                onClick={() => {
                  onPlaySound('click');
                  onUpdateProfile((prev) =>
                    prev.jukugo_mastered.includes(cardIdx)
                      ? prev
                      : { ...prev, jukugo_mastered: [...prev.jukugo_mastered, cardIdx] }
                  );
                  setCardIdx((i) => i + 1);
                }}
                className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.purple, color: '#1e1e2e' }}
              >
                Next Compound
              </button>
            ) : (
              <button
                type="button"
                onClick={startQuiz}
                className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
              >
                Start Compound Quiz
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div
            className="px-4 py-2 rounded-xl border text-xs font-semibold tabular-nums mb-4"
            style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.purple }}
          >
            Question {qIdx + 1} / {pool.length} · Score {score}
          </div>

          <div
            className="w-full max-w-xl rounded-2xl border px-8 py-6 text-center shadow-sm mb-4"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <div className="text-6xl font-bold mb-2" style={{ color: theme.fg }}>
              {currentQ.item.word}
            </div>
            <div className="text-xs" style={{ color: theme.subtext }}>
              Pick the correct reading and meaning
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
            {quizOptions.map((opt, idx) => {
              const correct = `${currentQ.item.reading} (${currentQ.item.meaning})`;
              let bg = theme.btn_bg;
              let fg = theme.btn_fg;
              if (answered) {
                if (opt === correct) {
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
                  className="kf-btn text-sm font-bold py-4 px-4 rounded-xl border cursor-pointer disabled:cursor-default"
                  style={{ backgroundColor: bg, borderColor: theme.border, color: fg }}
                >
                  <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
                  {opt}
                </button>
              );
            })}
          </div>

          {answered && (
            <div className="mt-4 flex flex-col items-center gap-3 max-w-xl w-full">
              <div
                className="w-full rounded-xl border px-5 py-3 text-sm font-semibold text-center"
                style={{
                  backgroundColor: theme.card,
                  borderColor: theme.border,
                  color:
                    picked === `${currentQ.item.reading} (${currentQ.item.meaning})`
                      ? theme.green
                      : theme.red,
                }}
              >
                {currentQ.item.exampleJp} — {currentQ.item.exampleEn}
              </div>
              <button
                type="button"
                onClick={handleNext}
                className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
                style={{ backgroundColor: theme.accent, color: '#ffffff' }}
              >
                {qIdx + 1 < pool.length ? 'Next Word (Enter)' : 'See Final Score'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Full JLPT N5 Mock Exam Simulator                                        */
/* -------------------------------------------------------------------------- */

interface MockQuestion {
  section: 'Vocab & Kanji' | 'Grammar & Conjugation' | 'Reading (Dokkai)';
  promptJp: string;
  contextLines?: string[];
  subPrompt?: string;
  options: string[];
  answer: string;
  explain: string;
}

function buildMockExamSet(): MockQuestion[] {
  const questions: MockQuestion[] = [];

  // 10 Vocab & Kanji / Jukugo questions
  const allKanji = N5_KANJI_STAGES.flatMap((s) => s.items);
  const kanjiSample = shuffleArray(allKanji).slice(0, 5);
  for (const k of kanjiSample) {
    const corr = `${k.romaji} (${k.meaning})`;
    const others = shuffleArray(allKanji.filter((x) => x.kanji !== k.kanji))
      .slice(0, 3)
      .map((x) => `${x.romaji} (${x.meaning})`);
    questions.push({
      section: 'Vocab & Kanji',
      promptJp: k.kanji,
      subPrompt: 'Select the correct Kanji reading & meaning:',
      options: shuffleArray([...others, corr]),
      answer: corr,
      explain: `${k.kanji} reads as ${k.romaji} (${k.meaning}).`,
    });
  }

  const vocabSample = shuffleArray(N5_VOCABULARY).slice(0, 5);
  for (const v of vocabSample) {
    const corr = `${v.romaji} (${v.meaning})`;
    const others = shuffleArray(N5_VOCABULARY.filter((x) => x.word !== v.word))
      .slice(0, 3)
      .map((x) => `${x.romaji} (${x.meaning})`);
    questions.push({
      section: 'Vocab & Kanji',
      promptJp: v.word,
      subPrompt: 'Select the matching N5 vocabulary meaning:',
      options: shuffleArray([...others, corr]),
      answer: corr,
      explain: `${v.word} = ${v.romaji} (${v.meaning}).`,
    });
  }

  // 10 Grammar + Conjugation + Counters questions
  const gramSample = shuffleArray(N5_GRAMMAR_QUIZ).slice(0, 4);
  for (const g of gramSample) {
    questions.push({
      section: 'Grammar & Conjugation',
      promptJp: g.jp,
      subPrompt: `English cue: ${g.en}`,
      options: shuffleArray(g.options),
      answer: g.answer,
      explain: g.explain,
    });
  }

  const conjSample = shuffleArray(N5_CONJUGATION_QUESTIONS).slice(0, 3);
  for (const c of conjSample) {
    questions.push({
      section: 'Grammar & Conjugation',
      promptJp: `${c.base} (${c.meaning})`,
      subPrompt: c.prompt,
      options: shuffleArray(c.options),
      answer: c.answer,
      explain: c.explain,
    });
  }

  const countSample = shuffleArray(N5_COUNTER_QUIZ).slice(0, 3);
  for (const cnt of countSample) {
    questions.push({
      section: 'Grammar & Conjugation',
      promptJp: cnt.q,
      subPrompt: cnt.en,
      options: shuffleArray(cnt.options),
      answer: cnt.answer,
      explain: cnt.explain,
    });
  }

  // 5 Reading Dokkai questions from passages
  const passagePool = shuffleArray(N5_PASSAGES);
  for (const p of passagePool) {
    for (const pq of p.questions) {
      if (questions.filter((x) => x.section === 'Reading (Dokkai)').length >= 5) break;
      questions.push({
        section: 'Reading (Dokkai)',
        promptJp: pq.q,
        contextLines: p.lines,
        subPrompt: p.title,
        options: shuffleArray(pq.options),
        answer: pq.answer,
        explain: pq.explain,
      });
    }
  }

  return questions;
}

interface MockExamViewProps {
  profile: UserProfile;
  theme: ThemePalette;
  onToggleFurigana: () => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const MockExamView: React.FC<MockExamViewProps> = ({
  profile,
  theme,
  onToggleFurigana,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [phase, setPhase] = useState<'intro' | 'running' | 'review'>('intro');
  const [timed, setTimed] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [qIdx, setQIdx] = useState(0);

  const startExam = () => {
    onPlaySound('click');
    setQuestions(buildMockExamSet());
    setAnswers({});
    setQIdx(0);
    setSecondsLeft(25 * 60);
    setPhase('running');
  };

  const finishExam = useCallback(() => {
    setPhase('review');
  }, []);

  useEffect(() => {
    if (phase !== 'running' || !timed) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          finishExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, timed, finishExam]);

  useEffect(() => {
    if (phase !== 'review' || questions.length === 0) return;
    const correctCount = questions.reduce(
      (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
      0
    );
    const pct = Math.round((correctCount / questions.length) * 100);
    onUpdateProfile((prev) => ({
      ...prev,
      mock_exam_best: Math.max(prev.mock_exam_best || 0, pct),
    }));
  }, [phase, questions, answers, onUpdateProfile]);

  if (phase === 'intro') {
    return (
      <div className="kf-view-enter flex-1 flex items-center justify-center p-6">
        <div
          className="w-full max-w-xl rounded-2xl border p-8 shadow-sm"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="flex items-center gap-2.5 mb-2" style={{ color: theme.accent }}>
            <Award className="w-6 h-6" />
            <h2 className="text-xl font-bold" style={{ color: theme.fg }}>
              JLPT N5 Full Simulation Exam
            </h2>
          </div>
          <p className="text-sm leading-relaxed mb-5" style={{ color: theme.subtext }}>
            25 exam-weighted questions across all non-listening JLPT N5 sections:
          </p>

          <div className="space-y-2 mb-6 text-sm">
            <div className="flex items-center gap-2" style={{ color: theme.fg }}>
              <BookOpen className="w-4 h-4 shrink-0" style={{ color: theme.purple }} />
              <span>Section 1: Language Knowledge — Kanji &amp; Vocabulary (10 Qs)</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: theme.fg }}>
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.accent }} />
              <span>Section 2: Grammar, Particles, Conjugation &amp; Counters (10 Qs)</span>
            </div>
            <div className="flex items-center gap-2" style={{ color: theme.fg }}>
              <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: theme.green }} />
              <span>Section 3: Reading Comprehension / Dokkai (5 Qs)</span>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm font-medium mb-5 cursor-pointer" style={{ color: theme.fg }}>
            <input type="checkbox" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            <span>Enable 25-minute exam timer (pass threshold: 70%)</span>
          </label>

          {profile.mock_exam_best > 0 && (
            <div className="text-xs font-semibold tabular-nums mb-5" style={{ color: theme.green }}>
              Personal Best Score: {profile.mock_exam_best}%
            </div>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startExam}
              className="kf-btn text-sm font-semibold px-6 py-3 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
            >
              Start Mock Exam
            </button>
            <button
              type="button"
              onClick={onBack}
              className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              Back to Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'review') {
    const sections: MockQuestion['section'][] = [
      'Vocab & Kanji',
      'Grammar & Conjugation',
      'Reading (Dokkai)',
    ];
    const totalCorrect = questions.reduce(
      (acc, q, idx) => (answers[idx] === q.answer ? acc + 1 : acc),
      0
    );
    const totalPct = questions.length ? Math.round((totalCorrect / questions.length) * 100) : 0;
    const passed = totalPct >= 70;

    return (
      <div className="kf-view-enter flex-1 max-w-4xl w-full mx-auto p-6 space-y-5">
        <div
          className="rounded-2xl border p-6 shadow-sm text-center"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div
            className="text-2xl font-bold mb-1"
            style={{ color: passed ? theme.green : theme.yellow }}
          >
            {passed ? 'JLPT N5 Mock Exam Passed!' : 'Keep Practicing — Almost There!'}
          </div>
          <div className="text-lg font-bold tabular-nums mb-4" style={{ color: theme.fg }}>
            Final Score: {totalCorrect} / {questions.length} ({totalPct}%)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {sections.map((sec) => {
              const secQs = questions
                .map((q, i) => ({ q, i }))
                .filter((x) => x.q.section === sec);
              const secOk = secQs.filter((x) => answers[x.i] === x.q.answer).length;
              const secPct = secQs.length ? Math.round((secOk / secQs.length) * 100) : 0;
              return (
                <div
                  key={sec}
                  className="rounded-xl border p-3.5"
                  style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}
                >
                  <div className="text-xs font-semibold" style={{ color: theme.subtext }}>
                    {sec}
                  </div>
                  <div className="text-lg font-bold tabular-nums mt-1" style={{ color: theme.fg }}>
                    {secOk} / {secQs.length} ({secPct}%)
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={startExam}
              className="kf-btn inline-flex items-center gap-1.5 text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.accent, color: '#ffffff' }}
            >
              <RefreshCw className="w-4 h-4" />
              New Exam Set
            </button>
            <button
              type="button"
              onClick={onBack}
              className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              Back to Menu
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          <h3 className="text-sm font-bold" style={{ color: theme.fg }}>
            Answer Review
          </h3>
          {questions.map((q, idx) => {
            const userAns = answers[idx];
            const ok = userAns === q.answer;
            return (
              <div
                key={`${q.promptJp}-${idx}`}
                className="rounded-xl border p-4 text-sm"
                style={{ backgroundColor: theme.card, borderColor: theme.border }}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold" style={{ color: theme.subtext }}>
                    Q{idx + 1} · {q.section}
                  </span>
                  <span
                    className="text-xs font-bold"
                    style={{ color: ok ? theme.green : theme.red }}
                  >
                    {ok ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                <div className="font-bold mb-1" style={{ color: theme.fg }}>
                  {q.promptJp}
                </div>
                {!ok && (
                  <div className="text-xs mb-1" style={{ color: theme.red }}>
                    Your answer: {userAns || 'Unanswered'} · Correct: {q.answer}
                  </div>
                )}
                <div className="text-xs" style={{ color: theme.subtext }}>
                  {q.explain}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const current = questions[qIdx];
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <div className="kf-view-enter flex-1 max-w-3xl w-full mx-auto p-6 flex flex-col justify-center">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          className="px-4 py-2 rounded-xl border text-xs font-semibold tabular-nums"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
        >
          {current.section} · Question {qIdx + 1} / {questions.length}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFurigana}
            className="kf-btn text-xs font-semibold px-3 py-2 rounded-xl border cursor-pointer"
            style={{
              backgroundColor: profile.furigana ? theme.accent : theme.card,
              borderColor: theme.border,
              color: profile.furigana ? '#ffffff' : theme.fg,
            }}
          >
            Furigana: {profile.furigana ? 'ON' : 'OFF'}
          </button>
          {timed && (
            <div
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold tabular-nums"
              style={{
                backgroundColor: theme.card,
                borderColor: theme.border,
                color: secondsLeft < 180 ? theme.red : theme.fg,
              }}
            >
              <Clock className="w-3.5 h-3.5" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          )}
        </div>
      </div>

      {current.contextLines && (
        <div
          className="rounded-2xl border px-6 py-4 mb-4 shadow-sm"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <FuriganaText
            lines={current.contextLines}
            theme={theme}
            showFurigana={profile.furigana}
            fontSize="sm"
            align="left"
          />
        </div>
      )}

      <div
        className="rounded-2xl border px-7 py-6 text-center shadow-sm mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        {current.subPrompt && (
          <div className="text-xs font-medium mb-2" style={{ color: theme.subtext }}>
            {current.subPrompt}
          </div>
        )}
        <div className="text-2xl sm:text-3xl font-bold" style={{ color: theme.fg }}>
          <FuriganaText
            lines={[current.promptJp]}
            theme={theme}
            showFurigana={profile.furigana}
            fontSize="md"
            align="center"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        {current.options.map((opt, idx) => {
          const isSelected = answers[qIdx] === opt;
          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              onClick={() => {
                onPlaySound('click');
                setAnswers((prev) => ({ ...prev, [qIdx]: opt }));
              }}
              className="kf-btn text-sm sm:text-base font-bold py-4 px-4 rounded-xl border cursor-pointer"
              style={{
                backgroundColor: isSelected ? theme.accent : theme.btn_bg,
                borderColor: theme.border,
                color: isSelected ? '#ffffff' : theme.btn_fg,
              }}
            >
              <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={qIdx === 0}
          onClick={() => {
            onPlaySound('click');
            setQIdx((i) => Math.max(0, i - 1));
          }}
          className="kf-btn text-xs font-semibold px-4 py-2.5 rounded-xl border cursor-pointer disabled:opacity-40"
          style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
        >
          Previous
        </button>

        {qIdx + 1 < questions.length ? (
          <button
            type="button"
            onClick={() => {
              onPlaySound('click');
              setQIdx((i) => i + 1);
            }}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Next Question →
          </button>
        ) : (
          <button
            type="button"
            onClick={finishExam}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Submit Exam ({Object.keys(answers).length}/{questions.length})
          </button>
        )}
      </div>
    </div>
  );
};

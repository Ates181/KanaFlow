import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Keyboard,
  RotateCcw,
  SkipForward,
  Trophy,
} from 'lucide-react';
import { getTypingModeMeta, getTypingPool } from '../data/typing';
import { matchTypingSegments, normalizeRomajiInput } from '../utils/romajiMatch';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, TypingItem, TypingMode, UserProfile } from '../types';

interface TypingPracticeViewProps {
  mode: TypingMode;
  retryMissedOnly?: boolean;
  profile: UserProfile;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
  onSwitchMode: (mode: TypingMode, retryMissedOnly?: boolean) => void;
}

function shuffleItems<T>(list: T[]): T[] {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const TypingPracticeView: React.FC<TypingPracticeViewProps> = ({
  mode,
  retryMissedOnly = false,
  profile,
  theme,
  onUpdateProfile,
  onPlaySound,
  onBack,
  onSwitchMode,
}) => {
  const meta = useMemo(() => getTypingModeMeta(mode), [mode]);

  const buildInitialDeck = useCallback((): TypingItem[] => {
    const base = getTypingPool(mode);
    if (retryMissedOnly) {
      const missedSet = new Set(profile.typing_missed_ids ?? []);
      return shuffleItems(base.filter((item) => missedSet.has(item.id)));
    }
    return shuffleItems(base);
    // Intentionally snapshot missed IDs when starting a new session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, retryMissedOnly]);

  const [deck, setDeck] = useState<TypingItem[]>(() => buildInitialDeck());
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [phase, setPhase] = useState<'typing' | 'matched' | 'summary'>('typing');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [hadErrorOnCurrent, setHadErrorOnCurrent] = useState(false);

  const [startTimeMs, setStartTimeMs] = useState<number | null>(null);
  const [endTimeMs, setEndTimeMs] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [charsTyped, setCharsTyped] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missedItems, setMissedItems] = useState<TypingItem[]>([]);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const completingRef = useRef(false);

  const currentItem = deck[index] ?? null;

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, [clearAdvanceTimer]);

  // Reset cleanly when mode or retry flag changes
  useEffect(() => {
    clearAdvanceTimer();
    completingRef.current = false;
    setDeck(buildInitialDeck());
    setIndex(0);
    setInput('');
    setShowHint(false);
    setPhase('typing');
    setFeedback(null);
    setHadErrorOnCurrent(false);
    setStartTimeMs(null);
    setEndTimeMs(null);
    setCorrectCount(0);
    setAttemptCount(0);
    setCharsTyped(0);
    setStreak(0);
    setBestStreak(0);
    setMissedItems([]);
  }, [mode, retryMissedOnly, buildInitialDeck, clearAdvanceTimer]);

  useEffect(() => {
    if (phase === 'typing') {
      inputRef.current?.focus();
    }
  }, [phase, index, deck.length]);

  const match = useMemo(() => {
    if (!currentItem) {
      return { status: 'empty' as const, matchedSegments: 0, maxMatchedChars: 0 };
    }
    return matchTypingSegments(input, currentItem.segments);
  }, [currentItem, input]);

  const elapsedMinutes =
    startTimeMs === null
      ? 0
      : Math.max(((endTimeMs ?? Date.now()) - startTimeMs) / 60000, 1 / 60);

  const kpm = elapsedMinutes > 0 && charsTyped > 0 ? Math.round(charsTyped / elapsedMinutes) : 0;
  const wpm = elapsedMinutes > 0 && charsTyped > 0 ? Math.round(charsTyped / 5 / elapsedMinutes) : 0;
  const accuracy =
    attemptCount > 0 ? Math.round((correctCount / attemptCount) * 100) : 100;

  const advanceToNext = useCallback(() => {
    clearAdvanceTimer();
    completingRef.current = false;
    setInput('');
    setShowHint(false);
    setFeedback(null);
    setHadErrorOnCurrent(false);

    if (index + 1 >= deck.length) {
      setEndTimeMs(Date.now());
      setPhase('summary');
    } else {
      setIndex((prev) => prev + 1);
      setPhase('typing');
    }
  }, [clearAdvanceTimer, deck.length, index]);

  const completeCurrentItem = useCallback(
    (rawValue: string) => {
      if (!currentItem || completingRef.current) return;
      completingRef.current = true;
      setPhase('matched');
      setFeedback(null);
      onPlaySound('correct');

      const now = Date.now();
      const effectiveStart = startTimeMs ?? now;
      if (startTimeMs === null) setStartTimeMs(now);

      const addedChars = normalizeRomajiInput(rawValue).length;
      const nextChars = charsTyped + addedChars;
      const isCleanHit = !hadErrorOnCurrent;
      const nextCorrect = isCleanHit ? correctCount + 1 : correctCount;
      const nextAttempts = isCleanHit ? attemptCount + 1 : attemptCount;
      const nextStreak = isCleanHit ? streak + 1 : streak;
      const nextBestStreak = Math.max(bestStreak, nextStreak);

      setCharsTyped(nextChars);
      setCorrectCount(nextCorrect);
      setAttemptCount(nextAttempts);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);

      const elapsedMin = Math.max((now - effectiveStart) / 60000, 1 / 60);
      const nextWpm = Math.round(nextChars / 5 / elapsedMin);

      onUpdateProfile((prev) => {
        const prevMissed = prev.typing_missed_ids ?? [];
        const updatedMissed = isCleanHit
          ? prevMissed.filter((id) => id !== currentItem.id)
          : prevMissed;
        return {
          ...prev,
          typing_missed_ids: updatedMissed,
          typing_best_wpm: Math.max(prev.typing_best_wpm ?? 0, nextWpm),
          typing_best_streak: Math.max(prev.typing_best_streak ?? 0, nextBestStreak),
        };
      });

      advanceTimerRef.current = window.setTimeout(() => {
        advanceToNext();
      }, 180);
    },
    [
      advanceToNext,
      attemptCount,
      bestStreak,
      charsTyped,
      correctCount,
      currentItem,
      hadErrorOnCurrent,
      onPlaySound,
      onUpdateProfile,
      startTimeMs,
      streak,
    ]
  );

  const registerMiss = useCallback(() => {
    if (!currentItem || phase !== 'typing') return;
    onPlaySound('wrong');
    setHadErrorOnCurrent(true);
    setAttemptCount((prev) => prev + 1);
    setStreak(0);
    setFeedback(`Check reading — expected: ${currentItem.primaryRomaji}`);

    setMissedItems((prev) =>
      prev.some((it) => it.id === currentItem.id) ? prev : [...prev, currentItem]
    );

    onUpdateProfile((prev) => {
      const existing = prev.typing_missed_ids ?? [];
      if (existing.includes(currentItem.id)) return prev;
      return {
        ...prev,
        typing_missed_ids: [...existing, currentItem.id],
      };
    });
  }, [currentItem, onPlaySound, onUpdateProfile, phase]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (phase !== 'typing' || !currentItem) return;
    const val = e.target.value;
    if (startTimeMs === null && val.length > 0) {
      setStartTimeMs(Date.now());
    }
    setInput(val);
    if (feedback) setFeedback(null);

    const res = matchTypingSegments(val, currentItem.segments);
    if (res.status === 'exact') {
      completeCurrentItem(val);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      setShowHint((prev) => !prev);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (phase === 'matched') {
        advanceToNext();
        return;
      }
      if (!currentItem) return;
      const res = matchTypingSegments(input, currentItem.segments);
      if (res.status === 'exact') {
        completeCurrentItem(input);
      } else {
        registerMiss();
      }
    }
  };

  const handleRestartRound = () => {
    clearAdvanceTimer();
    completingRef.current = false;
    setDeck(buildInitialDeck());
    setIndex(0);
    setInput('');
    setShowHint(false);
    setPhase('typing');
    setFeedback(null);
    setHadErrorOnCurrent(false);
    setStartTimeMs(null);
    setEndTimeMs(null);
    setCorrectCount(0);
    setAttemptCount(0);
    setCharsTyped(0);
    setStreak(0);
    setBestStreak(0);
    setMissedItems([]);
  };

  // Empty state (e.g. Retry Missed when no missed items remain for this mode)
  if (deck.length === 0) {
    return (
      <main className="max-w-3xl mx-auto px-4 md:px-6 pt-8 kf-view-enter">
        <div
          className="rounded-2xl border p-8 text-center space-y-4"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <CheckCircle2 className="w-10 h-10 mx-auto" style={{ color: theme.green }} />
          <h2 className="text-lg font-bold" style={{ color: theme.fg }}>
            No missed items left in {meta.title}
          </h2>
          <p className="text-xs max-w-md mx-auto" style={{ color: theme.subtext }}>
            Every previously missed item in this mode has been cleared. Start a full round to keep
            building speed and accuracy.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onSwitchMode(mode, false)}
              className="kf-btn text-xs font-semibold px-5 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: theme.accent, color: '#ffffff' }}
            >
              Start Full Round
            </button>
            <button
              type="button"
              onClick={onBack}
              className="kf-btn text-xs font-semibold px-4 py-2.5 rounded-xl border cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.fg,
              }}
            >
              Back to Typing Modes
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Session summary screen
  if (phase === 'summary') {
    return (
      <main className="max-w-3xl mx-auto px-4 md:px-6 pt-8 kf-view-enter space-y-5">
        <div
          className="rounded-2xl border p-6 md:p-8 space-y-6"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <div className="flex items-center gap-3">
            <Trophy className="w-7 h-7" style={{ color: theme.yellow }} />
            <div>
              <div className="text-xs font-semibold" style={{ color: theme.subtext }}>
                {retryMissedOnly ? 'Missed Review Complete' : 'Round Complete'}
              </div>
              <h2 className="text-xl font-bold" style={{ color: theme.fg }}>
                {meta.title}
              </h2>
            </div>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y tabular-nums"
            style={{ borderColor: theme.border }}
          >
            <div>
              <div className="text-[11px] font-medium" style={{ color: theme.subtext }}>
                Accuracy
              </div>
              <div className="text-2xl font-bold" style={{ color: theme.green }}>
                {accuracy}%
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium" style={{ color: theme.subtext }}>
                Speed (KPM)
              </div>
              <div className="text-2xl font-bold" style={{ color: theme.fg }}>
                {kpm}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium" style={{ color: theme.subtext }}>
                Speed (WPM)
              </div>
              <div className="text-2xl font-bold" style={{ color: theme.accent }}>
                {wpm}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-medium" style={{ color: theme.subtext }}>
                Best Streak
              </div>
              <div className="text-2xl font-bold" style={{ color: theme.yellow }}>
                {bestStreak}
              </div>
            </div>
          </div>

          {missedItems.length > 0 ? (
            <div className="space-y-2.5">
              <div className="text-xs font-semibold" style={{ color: theme.fg }}>
                Missed in this round ({missedItems.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                {missedItems.map((it) => (
                  <div
                    key={it.id}
                    className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    }}
                  >
                    <span className="font-semibold" style={{ color: theme.fg }}>
                      {it.display}
                    </span>
                    <span className="font-mono text-[11px]" style={{ color: theme.subtext }}>
                      {it.primaryRomaji}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: theme.green }}>
              <CheckCircle2 className="w-4 h-4" />
              <span>Clean round — zero missed items.</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {missedItems.length > 0 && (
              <button
                type="button"
                onClick={() => onSwitchMode(mode, true)}
                className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
                style={{ backgroundColor: theme.yellow, color: '#111827' }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Practice Missed ({missedItems.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleRestartRound}
              className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
              style={{ backgroundColor: theme.accent, color: '#ffffff' }}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>New Round</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl border cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                color: theme.fg,
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Modes</span>
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Active typing prompt
  const progressPct = Math.round((index / deck.length) * 100);
  const borderColor =
    phase === 'matched'
      ? theme.green
      : feedback || match.status === 'mismatch'
        ? theme.red
        : theme.border;

  let activeSegCounter = -1;

  return (
    <main className="max-w-4xl mx-auto px-4 md:px-6 pt-6 space-y-5 kf-view-enter">
      {/* Top bar + unboxed live metrics */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold" style={{ color: theme.accent }}>
            {retryMissedOnly ? `${meta.title} · Missed Review` : meta.title}
          </div>
          <div className="text-[11px]" style={{ color: theme.subtext }}>
            {meta.subtitle}
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-3 text-xs font-semibold tabular-nums whitespace-nowrap"
          style={{ color: theme.subtext }}
        >
          <span>
            Acc <strong style={{ color: theme.fg }}>{accuracy}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            KPM <strong style={{ color: theme.fg }}>{kpm}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            WPM <strong style={{ color: theme.accent }}>{wpm}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Streak <strong style={{ color: theme.yellow }}>{streak}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            <strong style={{ color: theme.fg }}>
              {index + 1}/{deck.length}
            </strong>
          </span>
        </div>
      </div>

      {/* Slim progress bar */}
      <div
        className="w-full h-1.5 rounded-full overflow-hidden"
        style={{ backgroundColor: theme.surface }}
      >
        <div
          className="h-full transition-all duration-200"
          style={{ width: `${progressPct}%`, backgroundColor: theme.accent }}
        />
      </div>

      {/* Prompt card */}
      <div
        className="rounded-2xl border p-6 md:p-10 space-y-6 transition-colors duration-150"
        style={{
          backgroundColor: theme.card,
          borderColor,
        }}
      >
        {/* Subtle unboxed category label */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium" style={{ color: theme.subtext }}>
          <span>{currentItem?.tag ?? (meta.isSentence ? 'Sentence' : 'Character')}</span>
          <span>Tab: toggle reading · Enter: check</span>
        </div>

        {/* Display prompt */}
        <div className="text-center space-y-3 py-2">
          {meta.isSentence && currentItem ? (
            <div className="text-2xl sm:text-3xl md:text-4xl font-bold leading-relaxed tracking-wide">
              {currentItem.segments.map((seg, segIdx) => {
                if (seg.isPunctuation) {
                  return (
                    <span key={segIdx} style={{ color: theme.subtext }}>
                      {seg.text}
                    </span>
                  );
                }
                activeSegCounter += 1;
                const isDone = activeSegCounter < match.matchedSegments || phase === 'matched';
                return (
                  <span
                    key={segIdx}
                    className="transition-colors duration-150"
                    style={{
                      color: isDone ? theme.green : theme.fg,
                    }}
                  >
                    {seg.text}
                  </span>
                );
              })}
            </div>
          ) : (
            <div
              className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-wide transition-colors duration-150"
              style={{ color: phase === 'matched' ? theme.green : theme.fg }}
            >
              {currentItem?.display}
            </div>
          )}

          {/* English meaning always shown for Kanji, Sentences, and small-tsu words */}
          {currentItem?.meaning && (
            <div className="text-sm font-medium" style={{ color: theme.subtext }}>
              {currentItem.meaning}
            </div>
          )}

          {/* Optional Reading / Hint panel */}
          {showHint && currentItem && (
            <div
              className="inline-block text-left rounded-xl border px-4 py-2.5 mt-2 space-y-1 max-w-xl"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
              }}
            >
              <div className="text-xs font-mono font-semibold" style={{ color: theme.accent }}>
                {currentItem.primaryRomaji}
              </div>
              {currentItem.hint && (
                <div className="text-[11px] leading-relaxed" style={{ color: theme.subtext }}>
                  {currentItem.hint}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input box */}
        <div className="max-w-xl mx-auto space-y-2.5">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={meta.isSentence ? 'Type romaji for the sentence…' : 'Type romaji…'}
            className="w-full rounded-xl border px-4 py-3.5 text-center font-mono text-base md:text-lg outline-none transition-colors duration-150"
            style={{
              backgroundColor: theme.surface,
              borderColor,
              color: theme.fg,
            }}
          />

          {/* Status row with icon + text (never hue-only) */}
          <div className="min-h-[20px] flex items-center justify-center gap-1.5 text-xs font-semibold">
            {phase === 'matched' ? (
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.green }}>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Matched</span>
              </span>
            ) : feedback ? (
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.red }}>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>{feedback}</span>
              </span>
            ) : match.status === 'mismatch' ? (
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.red }}>
                <AlertCircle className="w-3.5 h-3.5" />
                <span>Check spelling</span>
              </span>
            ) : match.status === 'prefix' ? (
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.accent }}>
                <Keyboard className="w-3.5 h-3.5" />
                <span>Keep typing…</span>
              </span>
            ) : (
              <span style={{ color: theme.subtext }}>
                Auto-advances on exact romaji match
              </span>
            )}
          </div>
        </div>

        {/* Action controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              setShowHint((prev) => !prev);
              inputRef.current?.focus();
            }}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.fg,
            }}
          >
            {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showHint ? 'Hide Reading' : 'Show Reading'}</span>
          </button>

          <button
            type="button"
            onClick={advanceToNext}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.fg,
            }}
          >
            <SkipForward className="w-3.5 h-3.5" />
            <span>Skip</span>
          </button>

          <button
            type="button"
            onClick={handleRestartRound}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.fg,
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restart</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: theme.surface,
              borderColor: theme.border,
              color: theme.subtext,
            }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        </div>
      </div>
    </main>
  );
};

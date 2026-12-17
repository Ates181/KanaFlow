import React, { useCallback, useEffect, useRef, useState } from 'react';
import { shuffleArray } from '../utils/profile';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette } from '../types';

export interface MixedPoolItem {
  prompt: string;
  ans: string;
}

interface MixedDrillViewProps {
  pool: MixedPoolItem[];
  theme: ThemePalette;
  onPlaySound: (kind: SoundKind) => void;
}

export const MixedDrillView: React.FC<MixedDrillViewProps> = ({
  pool,
  theme,
  onPlaySound,
}) => {
  const [currItem, setCurrItem] = useState<MixedPoolItem | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [times, setTimes] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ text: string; color: string }>({
    text: 'Press keys 1-4 or click an answer',
    color: theme.subtext,
  });

  const lastPromptRef = useRef<string>('');
  const startTimeRef = useRef<number>(Date.now());

  const nextQuestion = useCallback(() => {
    if (pool.length === 0) return;
    let item = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1) {
      let guard = 0;
      while (item.prompt === lastPromptRef.current && guard < 10) {
        item = pool[Math.floor(Math.random() * pool.length)];
        guard += 1;
      }
    }
    lastPromptRef.current = item.prompt;
    const others = Array.from(new Set(pool.filter((x) => x.ans !== item.ans).map((x) => x.ans)));
    const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
    setCurrItem(item);
    setOptions(shuffleArray([...picks, item.ans]));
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
      if (picked === currItem.ans) {
        onPlaySound('correct');
        setTimes((prev) => [...prev, elapsed]);
        setFeedback({ text: `Correct! (${elapsed.toFixed(2)}s) ✓`, color: theme.green });
      } else {
        onPlaySound('wrong');
        setTimes((prev) => [...prev, 5.0]);
        setFeedback({ text: `Wrong! ${currItem.prompt} is ${currItem.ans}`, color: theme.red });
      }
      nextQuestion();
    },
    [currItem, options, onPlaySound, theme.green, theme.red, nextQuestion]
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
      ? `Active Pool: ${pool.length} items  |  Avg Speed: ${(times.reduce((a, b) => a + b, 0) / times.length).toFixed(2)}s`
      : `Active Pool: ${pool.length} items  |  Avg Speed: --`;

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="text-base font-bold mb-2" style={{ color: theme.accent }}>
        Custom Mixed Reflex Speed Drill
      </div>
      <div
        className="px-4 py-1.5 rounded-xl border text-xs font-semibold tabular-nums mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
      >
        {avgText}
      </div>

      {currItem && (
        <div className="text-[100px] leading-none font-bold my-3" style={{ color: theme.fg }}>
          {currItem.prompt}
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

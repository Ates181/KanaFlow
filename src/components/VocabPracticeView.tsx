import React, { useCallback, useEffect, useRef, useState } from 'react';
import { shuffleArray } from '../utils/profile';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile, VocabItem } from '../types';

interface VocabPracticeViewProps {
  wordPool: VocabItem[];
  reverseMode: boolean;
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
}

export const VocabPracticeView: React.FC<VocabPracticeViewProps> = ({
  wordPool,
  reverseMode,
  theme,
  onUpdateProfile,
  onPlaySound,
}) => {
  const [prompt, setPrompt] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [correctStr, setCorrectStr] = useState('');
  const [currentItem, setCurrentItem] = useState<VocabItem | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; color: string }>({
    text: reverseMode
      ? 'Pick the matching Japanese word'
      : 'Read the word and pick its pronunciation + meaning',
    color: theme.subtext,
  });
  const lastWordRef = useRef<string>('');

  const nextQuestion = useCallback(() => {
    if (wordPool.length === 0) return;
    let item = wordPool[Math.floor(Math.random() * wordPool.length)];
    if (wordPool.length > 1) {
      let guard = 0;
      while (item.word === lastWordRef.current && guard < 10) {
        item = wordPool[Math.floor(Math.random() * wordPool.length)];
        guard += 1;
      }
    }
    lastWordRef.current = item.word;

    let promptStr: string;
    let corr: string;
    let others: string[];

    if (reverseMode) {
      promptStr = item.meaning.charAt(0).toUpperCase() + item.meaning.slice(1);
      corr = `${item.word}  (${item.romaji})`;
      others = Array.from(
        new Set(wordPool.filter((w) => w.meaning !== item.meaning).map((w) => `${w.word}  (${w.romaji})`))
      );
    } else {
      promptStr = item.word;
      corr = `${item.romaji}  (${item.meaning})`;
      others = Array.from(
        new Set(wordPool.filter((w) => w.word !== item.word).map((w) => `${w.romaji}  (${w.meaning})`))
      );
    }

    const picks = shuffleArray(others).slice(0, Math.min(3, others.length));
    setCurrentItem(item);
    setPrompt(promptStr);
    setCorrectStr(corr);
    setOptions(shuffleArray([...picks, corr]));
  }, [wordPool, reverseMode]);

  useEffect(() => {
    nextQuestion();
  }, [nextQuestion]);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (!currentItem || idx >= options.length) return;
      const picked = options[idx];
      if (picked === correctStr) {
        onPlaySound('correct');
        onUpdateProfile((prev) => {
          if (prev.vocab_mastered.includes(currentItem.word)) return prev;
          return { ...prev, vocab_mastered: [...prev.vocab_mastered, currentItem.word] };
        });
        setFeedback({
          text: `Correct! ${currentItem.word} = ${currentItem.romaji} (${currentItem.meaning}) ✓`,
          color: theme.green,
        });
      } else {
        onPlaySound('wrong');
        setFeedback({
          text: `Wrong! ${currentItem.word} is ${currentItem.romaji} (${currentItem.meaning})`,
          color: theme.red,
        });
      }
      nextQuestion();
    },
    [currentItem, options, correctStr, onPlaySound, onUpdateProfile, theme.green, theme.red, nextQuestion]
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

  const modeTag = reverseMode
    ? 'Reverse Recall (Meaning → Japanese)'
    : 'Word Reading (Japanese → Meaning)';

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="text-sm font-semibold mb-4 text-center" style={{ color: theme.accent }}>
        JLPT N5 Vocabulary · {modeTag}
      </div>

      <div
        className="w-full max-w-2xl rounded-2xl border px-8 py-8 text-center shadow-sm mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div
          className={`${reverseMode ? 'text-4xl' : 'text-7xl'} font-bold`}
          style={{ color: theme.fg }}
        >
          {prompt}
        </div>
      </div>

      <div className="text-sm font-semibold my-2 text-center" style={{ color: feedback.color }}>
        {feedback.text}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 w-full max-w-2xl">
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

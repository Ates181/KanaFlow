import React, { useState } from 'react';
import brushIconImg from '../assets/images/kanaflow_brush_icon.png';
import { STAGES } from '../data';
import type { ThemePalette } from '../types';

interface WelcomeScreenProps {
  theme: ThemePalette;
  onComplete: (username: string, unlockedStages: number[], learnedChars: string[]) => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
}

const HIRA_OPTIONS = [
  { label: 'None (Start from scratch)', val: 0 },
  { label: 'First 15 chars (a - so)', val: 1 },
  { label: 'First 30 chars (a - ho)', val: 2 },
  { label: 'All 46 basic Hiragana', val: 3 },
];

const KATA_OPTIONS = [
  { label: 'None (Start from scratch)', val: 0 },
  { label: 'First 15 chars (a - so)', val: 1 },
  { label: 'First 30 chars (a - ho)', val: 2 },
  { label: 'All 46 basic Katakana', val: 3 },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ theme, onComplete, onToast }) => {
  const [name, setName] = useState('');
  const [hiraLevel, setHiraLevel] = useState(0);
  const [kataLevel, setKataLevel] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      onToast('Please enter your name first.', 'red');
      return;
    }

    const unlocked = new Set<number>([0, 5]);
    const learned = new Set<string>();

    for (let i = 0; i < hiraLevel; i += 1) {
      for (const ch of Object.keys(STAGES[i].chars)) {
        learned.add(ch);
      }
    }
    for (let i = 0; i <= hiraLevel; i += 1) {
      if (i <= 4) unlocked.add(i);
    }

    for (let j = 0; j < kataLevel; j += 1) {
      for (const ch of Object.keys(STAGES[j + 5].chars)) {
        learned.add(ch);
      }
    }
    for (let j = 0; j <= kataLevel; j += 1) {
      if (j + 5 <= 9) unlocked.add(j + 5);
    }

    onComplete(
      trimmed,
      Array.from(unlocked).sort((a, b) => a - b),
      Array.from(learned)
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: theme.bg }}>
      <form
        onSubmit={handleSubmit}
        className="kf-view-enter w-full max-w-md rounded-2xl border px-9 py-8 shadow-sm"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#fbf7ef] border border-black/10 flex items-center justify-center p-1.5 mx-auto mb-3 shadow-xs">
          <img src={brushIconImg} alt="KanaFlow Emblem" className="w-full h-full object-contain" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-1" style={{ color: theme.fg }}>
          Welcome to KanaFlow
        </h1>
        <p className="text-sm text-center mb-6" style={{ color: theme.subtext }}>
          Offline JLPT N5 Suite · Customize your starting level
        </p>

        <label className="block text-xs font-semibold mb-1.5" style={{ color: theme.fg }}>
          Your Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name..."
          autoFocus
          className="w-full px-4 py-2.5 rounded-xl border text-sm font-medium outline-none mb-5"
          style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
        />

        <div className="mb-5">
          <div className="text-xs font-semibold mb-2" style={{ color: theme.accent }}>
            How much Hiragana do you already know?
          </div>
          <div className="space-y-1.5">
            {HIRA_OPTIONS.map((opt) => (
              <label key={opt.val} className="flex items-center gap-2.5 text-sm cursor-pointer" style={{ color: theme.fg }}>
                <input
                  type="radio"
                  name="hiraLevel"
                  checked={hiraLevel === opt.val}
                  onChange={() => setHiraLevel(opt.val)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <div className="text-xs font-semibold mb-2" style={{ color: theme.yellow }}>
            How much Katakana do you already know?
          </div>
          <div className="space-y-1.5">
            {KATA_OPTIONS.map((opt) => (
              <label key={opt.val} className="flex items-center gap-2.5 text-sm cursor-pointer" style={{ color: theme.fg }}>
                <input
                  type="radio"
                  name="kataLevel"
                  checked={kataLevel === opt.val}
                  onChange={() => setKataLevel(opt.val)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="kf-btn w-full text-sm font-semibold py-3 rounded-xl cursor-pointer"
          style={{ backgroundColor: theme.accent, color: '#ffffff' }}
        >
          Create Local Profile &amp; Begin →
        </button>
      </form>
    </div>
  );
};

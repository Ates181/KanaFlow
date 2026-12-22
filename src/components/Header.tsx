import React from 'react';
import { ArrowLeft, Flame, Maximize2 } from 'lucide-react';
import brushIconImg from '../assets/images/kanaflow_brush_icon.png';
import { getAllPercentages } from '../utils/profile';
import type { ThemePalette, UserProfile } from '../types';

interface HeaderProps {
  profile: UserProfile;
  theme: ThemePalette;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onBack?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  theme,
  isFullscreen,
  onToggleFullscreen,
  onBack,
}) => {
  const { hiraPct, kataPct, kanjiPct, vocabPct, gramPct, readPct } = getAllPercentages(profile);
  const streakDays = profile.streak || 1;

  const isDesktopWindow =
    typeof window !== 'undefined' && Boolean(window.kanaflowDesktop) && !isFullscreen;

  return (
    <header
      className={`w-full px-6 py-3 border-b ${isDesktopWindow ? 'kf-window-drag pr-[148px]' : ''}`}
      style={{ backgroundColor: theme.card, borderColor: theme.border }}
    >
      <div
        className={`w-full flex items-center justify-between gap-6 ${isFullscreen ? 'md:pr-28' : ''}`}
      >
        {/* Zone 1: Brushed あ App Emblem + Wordmark */}
        <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
          <div className="w-8 h-8 rounded-xl bg-[#fbf7ef] border border-black/10 flex items-center justify-center p-1 shadow-xs shrink-0">
            <img
              src={brushIconImg}
              alt="KanaFlow Emblem"
              className="w-full h-full object-contain"
            />
          </div>
          <span className="text-lg font-bold tracking-tight" style={{ color: theme.fg }}>
            KanaFlow
          </span>
          <span className="text-xs font-medium" style={{ color: theme.subtext }}>
            {profile.username}
          </span>
        </div>

        {/* Zone 2: Clean unboxed tabular progress summary with balanced spacing */}
        <div
          className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-3 px-4 text-xs font-medium tabular-nums whitespace-nowrap overflow-x-auto kf-window-no-drag"
          style={{ color: theme.subtext }}
        >
          <span className="inline-flex items-center gap-1 font-semibold" style={{ color: theme.yellow }}>
            <Flame className="w-3.5 h-3.5" />
            {streakDays}d
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Hira <strong style={{ color: theme.green }}>{hiraPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Kata <strong style={{ color: theme.yellow }}>{kataPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Kanji <strong style={{ color: theme.purple }}>{kanjiPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Vocab <strong style={{ color: theme.accent }}>{vocabPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Gram <strong style={{ color: theme.green }}>{gramPct}%</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Read <strong style={{ color: theme.accent }}>{readPct}%</strong>
          </span>
        </div>

        {/* Zone 3: Windowed Mode Controls (Back to Menu in lessons + Enter Fullscreen) */}
        {!isFullscreen && (
          <div className="flex items-center gap-2 shrink-0 pl-2 kf-window-no-drag">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: theme.btn_bg,
                  color: theme.fg,
                  borderColor: theme.border,
                }}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Menu
              </button>
            )}

            <button
              type="button"
              onClick={onToggleFullscreen}
              title="Enter Fullscreen Study Mode"
              aria-label="Enter Fullscreen"
              className="kf-btn w-8 h-8 rounded-xl border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: theme.btn_bg,
                borderColor: theme.border,
                color: theme.subtext,
              }}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

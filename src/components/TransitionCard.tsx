import React from 'react';
import type { ThemePalette } from '../types';

interface TransitionCardProps {
  theme: ThemePalette;
  title: string;
  subtitle: string;
  btnText: string;
  onPrimary: () => void;
  accentKey?: 'green' | 'yellow' | 'red' | 'accent' | 'purple';
  extraBtn?: { label: string; onClick: () => void };
}

export const TransitionCard: React.FC<TransitionCardProps> = ({
  theme,
  title,
  subtitle,
  btnText,
  onPrimary,
  accentKey = 'green',
  extraBtn,
}) => {
  const accentColor = theme[accentKey];
  const primaryTextColor =
    accentKey === 'green' || accentKey === 'yellow' || accentKey === 'purple'
      ? '#1e1e2e'
      : '#ffffff';

  return (
    <div className="kf-view-enter flex-1 flex items-center justify-center p-6">
      <div
        className="max-w-xl w-full rounded-2xl border px-10 py-9 text-center shadow-sm"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <h2 className="text-2xl font-bold mb-3" style={{ color: accentColor }}>
          {title}
        </h2>
        <p className="text-base whitespace-pre-line mb-7 leading-relaxed" style={{ color: theme.fg }}>
          {subtitle}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onPrimary}
            className="kf-btn text-sm font-bold px-6 py-3 rounded-xl cursor-pointer"
            style={{ backgroundColor: accentColor, color: primaryTextColor }}
          >
            {btnText}
          </button>

          {extraBtn && (
            <button
              type="button"
              onClick={extraBtn.onClick}
              className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl border cursor-pointer"
              style={{
                backgroundColor: theme.btn_bg,
                borderColor: theme.border,
                color: theme.fg,
              }}
            >
              {extraBtn.label}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

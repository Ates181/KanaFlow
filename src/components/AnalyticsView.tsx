import React from 'react';
import type { HistoryEntry, ThemePalette } from '../types';

interface AnalyticsViewProps {
  theme: ThemePalette;
  history: HistoryEntry[];
  improvedChars: string[];
  onBack: () => void;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  theme,
  history,
  improvedChars,
  onBack,
}) => {
  const w = 840;
  const h = 360;
  const padL = 65;
  const padR = 45;
  const padT = 36;
  const padB = 68;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const recent = history.slice(-10);
  const n = recent.length;

  const points = recent.map((item, i) => {
    const x = padL + (n === 1 ? plotW / 2 : (i / (n - 1)) * plotW);
    const y = h - padB - (Math.min(item.avg_time, 5.0) / 5.0) * plotH;
    const gameNo = history.length - n + i + 1;
    return { x, y, item, gameNo };
  });

  let summaryText = '';
  let summaryColor = theme.accent;
  if (history.length === 1) {
    summaryText = `First Session Recorded · Average Speed: ${history[0].avg_time.toFixed(2)}s`;
    summaryColor = theme.accent;
  } else if (history.length > 1) {
    const firstAvg = history[0].avg_time;
    const lastAvg = history[history.length - 1].avg_time;
    const pctChange = firstAvg > 0 ? ((firstAvg - lastAvg) / firstAvg) * 100 : 0;
    const direction = pctChange >= 0 ? 'faster' : 'slower';
    summaryText = `First (${history[0].date}): ${firstAvg.toFixed(2)}s  ·  Latest (${history[history.length - 1].date}): ${lastAvg.toFixed(2)}s  ·  Overall: ${Math.abs(pctChange).toFixed(1)}% ${direction}`;
    summaryColor = pctChange >= 0 ? theme.green : theme.red;
  }

  return (
    <div className="kf-view-enter max-w-5xl w-full mx-auto px-6 py-6">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-xl font-bold" style={{ color: theme.fg }}>
          Session Summary &amp; Long-Term Progress
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl border cursor-pointer"
          style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
        >
          ← Back to Menu
        </button>
      </div>

      {improvedChars.length > 0 && (
        <div
          className="rounded-xl border px-5 py-3 mb-4 text-center text-sm font-semibold"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.green }}
        >
          Improved on marked characters: &nbsp; {improvedChars.join('  ·  ')}
        </div>
      )}

      {history.length === 0 ? (
        <div
          className="rounded-2xl border px-6 py-16 text-center text-sm"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.subtext }}
        >
          No completed speed sessions yet. Finish a drill to see your progress graph.
        </div>
      ) : (
        <>
          <div
            className="rounded-xl border px-5 py-3 mb-4 text-center text-sm font-semibold tabular-nums"
            style={{ backgroundColor: theme.card, borderColor: theme.border, color: summaryColor }}
          >
            {summaryText}
          </div>

          <div
            className="rounded-2xl border p-5 overflow-x-auto flex justify-center"
            style={{ backgroundColor: theme.card, borderColor: theme.border }}
          >
            <svg
              viewBox={`0 0 ${w} ${h}`}
              className="w-full max-w-[840px] h-auto"
              role="img"
              aria-label="Speed drill progress line chart"
            >
              <line x1={padL} y1={padT} x2={padL} y2={h - padB} stroke={theme.subtext} strokeWidth={2} />
              <line x1={padL} y1={h - padB} x2={w - padR} y2={h - padB} stroke={theme.subtext} strokeWidth={2} />

              {[0, 1, 2, 3, 4, 5].map((sec) => {
                const y = h - padB - (sec / 5.0) * plotH;
                return (
                  <g key={sec}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={w - padR}
                      y2={y}
                      stroke={theme.btn_bg}
                      strokeDasharray="4 4"
                      strokeWidth={1}
                    />
                    <text x={padL - 12} y={y + 4} textAnchor="end" fill={theme.subtext} fontSize="12">
                      {sec}.0s
                    </text>
                  </g>
                );
              })}

              {points.length > 1 && (
                <polyline
                  fill="none"
                  stroke={theme.accent}
                  strokeWidth={3}
                  points={points.map((p) => `${p.x},${p.y}`).join(' ')}
                />
              )}

              {points.map((pt) => (
                <g key={pt.gameNo}>
                  <circle cx={pt.x} cy={pt.y} r={6} fill={theme.green} stroke={theme.card} strokeWidth={2} />
                  <text x={pt.x} y={pt.y - 14} textAnchor="middle" fill={theme.fg} fontSize="12" fontWeight="bold">
                    {pt.item.avg_time.toFixed(2)}s
                  </text>
                  <text x={pt.x} y={h - padB + 22} textAnchor="middle" fill={theme.fg} fontSize="12" fontWeight="bold">
                    #{pt.gameNo}
                  </text>
                  <text x={pt.x} y={h - padB + 40} textAnchor="middle" fill={theme.subtext} fontSize="11">
                    {pt.item.date}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </>
      )}
    </div>
  );
};

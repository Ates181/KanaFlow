import React from 'react';
import type { ThemePalette } from '../types';

interface FuriganaTextProps {
  lines: string[];
  theme: ThemePalette;
  showFurigana: boolean;
  fontSize?: 'sm' | 'md' | 'lg' | 'xl';
  align?: 'left' | 'center';
}

interface Segment {
  base: string;
  furi: string | null;
}

const TOKEN_REGEX = /\[([^|\]]+)\|([^\]]+)\]/g;

export function parseFuriganaSegments(text: string): Segment[] {
  const segments: Segment[] = [];
  let lastIndex = 0;
  TOKEN_REGEX.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = TOKEN_REGEX.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ base: text.slice(lastIndex, match.index), furi: null });
    }
    segments.push({ base: match[1], furi: match[2] });
    lastIndex = TOKEN_REGEX.lastIndex;
  }
  if (lastIndex < text.length) {
    segments.push({ base: text.slice(lastIndex), furi: null });
  }
  return segments;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg' | 'xl', string> = {
  sm: 'text-[17px] leading-[2.3]',
  md: 'text-[20px] leading-[2.35]',
  lg: 'text-[23px] leading-[2.4]',
  xl: 'text-[26px] leading-[2.45]',
};

export const FuriganaText: React.FC<FuriganaTextProps> = ({
  lines,
  theme,
  showFurigana,
  fontSize = 'lg',
  align = 'left',
}) => {
  return (
    <div
      className={`font-bold ${SIZE_CLASSES[fontSize]} ${align === 'center' ? 'text-center' : 'text-left'}`}
      style={{ color: theme.fg }}
    >
      {lines.map((line, lineIdx) => {
        const segments = parseFuriganaSegments(line);
        return (
          <div key={lineIdx} className="my-1">
            {segments.map((seg, segIdx) => {
              if (!seg.furi) {
                return <span key={segIdx}>{seg.base}</span>;
              }
              if (!showFurigana) {
                return <span key={segIdx}>{seg.base}</span>;
              }
              return (
                <ruby key={segIdx} className="mx-[1px]">
                  {seg.base}
                  <rt style={{ color: theme.accent }}>{seg.furi}</rt>
                </ruby>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

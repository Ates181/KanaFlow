import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Keyboard,
  Languages,
  RotateCcw,
  Sparkles,
  Type,
} from 'lucide-react';
import {
  TYPING_HIRAGANA_ITEMS,
  TYPING_KANJI_ITEMS,
  TYPING_KATAKANA_ITEMS,
  TYPING_SENTENCE_HIRAGANA,
  TYPING_SENTENCE_KATAKANA,
  TYPING_SENTENCE_MIXED,
} from '../data/typing';
import type { ThemePalette, TypingMode, UserProfile } from '../types';

interface TypingHubTabProps {
  profile: UserProfile;
  theme: ThemePalette;
  onStartTyping: (mode: TypingMode, retryMissedOnly?: boolean) => void;
}

interface ModeCardDef {
  id: string;
  number: string;
  title: string;
  jpSample: string;
  description: string;
  meta: string;
  accentColor: string;
  icon: React.ReactNode;
  onClick: () => void;
  missedCount?: number;
  onRetryMissed?: () => void;
}

export const TypingHubTab: React.FC<TypingHubTabProps> = ({
  profile,
  theme,
  onStartTyping,
}) => {
  const [view, setView] = useState<'root' | 'sentences'>('root');

  const missedIds = useMemo(
    () => new Set(profile.typing_missed_ids ?? []),
    [profile.typing_missed_ids]
  );

  const missedCounts = useMemo(() => {
    const countFor = (items: { id: string }[]) =>
      items.reduce((sum, item) => sum + (missedIds.has(item.id) ? 1 : 0), 0);
    return {
      hiragana: countFor(TYPING_HIRAGANA_ITEMS),
      katakana: countFor(TYPING_KATAKANA_ITEMS),
      kanji: countFor(TYPING_KANJI_ITEMS),
      sentence_hiragana: countFor(TYPING_SENTENCE_HIRAGANA),
      sentence_katakana: countFor(TYPING_SENTENCE_KATAKANA),
      sentence_mixed: countFor(TYPING_SENTENCE_MIXED),
    };
  }, [missedIds]);

  const totalSentences =
    TYPING_SENTENCE_HIRAGANA.length +
    TYPING_SENTENCE_KATAKANA.length +
    TYPING_SENTENCE_MIXED.length;

  const totalSentenceMissed =
    missedCounts.sentence_hiragana +
    missedCounts.sentence_katakana +
    missedCounts.sentence_mixed;

  const totalMissed =
    missedCounts.hiragana +
    missedCounts.katakana +
    missedCounts.kanji +
    totalSentenceMissed;

  const rootCards: ModeCardDef[] = [
    {
      id: 'hiragana',
      number: '01',
      title: 'Hiragana',
      jpSample: 'がっこう・きっぷ',
      description:
        'All basic 46 characters plus dakuten, handakuten, yōon combos, and real small っ words.',
      meta: `${TYPING_HIRAGANA_ITEMS.length} items${missedCounts.hiragana > 0 ? ` · ${missedCounts.hiragana} missed` : ''}`,
      accentColor: theme.green,
      icon: <Type className="w-4 h-4" />,
      onClick: () => onStartTyping('hiragana'),
      missedCount: missedCounts.hiragana,
      onRetryMissed: () => onStartTyping('hiragana', true),
    },
    {
      id: 'katakana',
      number: '02',
      title: 'Katakana',
      jpSample: 'チケット・ベッド',
      description:
        'All basic 46 characters plus dakuten, handakuten, yōon combos, long ー, and small ッ words.',
      meta: `${TYPING_KATAKANA_ITEMS.length} items${missedCounts.katakana > 0 ? ` · ${missedCounts.katakana} missed` : ''}`,
      accentColor: theme.yellow,
      icon: <Type className="w-4 h-4" />,
      onClick: () => onStartTyping('katakana'),
      missedCount: missedCounts.katakana,
      onRetryMissed: () => onStartTyping('katakana', true),
    },
    {
      id: 'kanji',
      number: '03',
      title: 'Kanji',
      jpSample: '日・学・食',
      description:
        'All 110 JLPT N5 Kanji. Type any accepted on’yomi or kun’yomi reading to advance automatically.',
      meta: `${TYPING_KANJI_ITEMS.length} items${missedCounts.kanji > 0 ? ` · ${missedCounts.kanji} missed` : ''}`,
      accentColor: theme.purple,
      icon: <Languages className="w-4 h-4" />,
      onClick: () => onStartTyping('kanji'),
      missedCount: missedCounts.kanji,
      onRetryMissed: () => onStartTyping('kanji', true),
    },
    {
      id: 'sentences',
      number: '04',
      title: 'Sentences',
      jpSample: '今日・コーヒー・は',
      description:
        'Full sentence typing with 3 modes: pure Hiragana, pure Katakana, and mixed JLPT N5 sentences.',
      meta: `3 modes · ${totalSentences} sentences${totalSentenceMissed > 0 ? ` · ${totalSentenceMissed} missed` : ''}`,
      accentColor: theme.accent,
      icon: <Sparkles className="w-4 h-4" />,
      onClick: () => setView('sentences'),
    },
  ];

  const sentenceCards: ModeCardDef[] = [
    {
      id: 'sentence_hiragana',
      number: '01',
      title: 'Hiragana Sentences',
      jpSample: 'きょう は がっこう へ',
      description:
        'Complete hiragana sentences testing dakuten, yōon, particles (は/へ/を), and small っ words.',
      meta: `${TYPING_SENTENCE_HIRAGANA.length} sentences${missedCounts.sentence_hiragana > 0 ? ` · ${missedCounts.sentence_hiragana} missed` : ''}`,
      accentColor: theme.green,
      icon: <Type className="w-4 h-4" />,
      onClick: () => onStartTyping('sentence_hiragana'),
      missedCount: missedCounts.sentence_hiragana,
      onRetryMissed: () => onStartTyping('sentence_hiragana', true),
    },
    {
      id: 'sentence_katakana',
      number: '02',
      title: 'Katakana Sentences',
      jpSample: 'ホットコーヒー と ケーキ',
      description:
        'Natural katakana loanword phrases featuring small ッ, yōon digraphs, and long vowel marks ー.',
      meta: `${TYPING_SENTENCE_KATAKANA.length} sentences${missedCounts.sentence_katakana > 0 ? ` · ${missedCounts.sentence_katakana} missed` : ''}`,
      accentColor: theme.yellow,
      icon: <Type className="w-4 h-4" />,
      onClick: () => onStartTyping('sentence_katakana'),
      missedCount: missedCounts.sentence_katakana,
      onRetryMissed: () => onStartTyping('sentence_katakana', true),
    },
    {
      id: 'sentence_mixed',
      number: '03',
      title: 'Mixed JLPT N5 Sentences',
      jpSample: '毎日 コーヒー を 飲みます',
      description:
        'Real N5 sentences mixing Hiragana, Katakana, and Kanji with accurate contextual kanji readings.',
      meta: `${TYPING_SENTENCE_MIXED.length} sentences${missedCounts.sentence_mixed > 0 ? ` · ${missedCounts.sentence_mixed} missed` : ''}`,
      accentColor: theme.accent,
      icon: <Languages className="w-4 h-4" />,
      onClick: () => onStartTyping('sentence_mixed'),
      missedCount: missedCounts.sentence_mixed,
      onRetryMissed: () => onStartTyping('sentence_mixed', true),
    },
  ];

  const cards = view === 'root' ? rootCards : sentenceCards;

  return (
    <div className="space-y-6 kf-view-enter">
      {/* Header row with unboxed stats */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          {view === 'sentences' && (
            <button
              type="button"
              onClick={() => setView('root')}
              className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap mb-1"
              style={{ color: theme.accent }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Typing Modes
            </button>
          )}
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5" style={{ color: theme.accent }} />
            <h2 className="text-xl font-bold tracking-tight" style={{ color: theme.fg }}>
              {view === 'root' ? 'Romaji Typing Studio' : 'Sentence Typing Modes'}
            </h2>
          </div>
          <p className="text-xs leading-relaxed max-w-2xl" style={{ color: theme.subtext }}>
            {view === 'root'
              ? 'Type the romaji reading from your keyboard. Matches advance automatically or press Enter to check. Flexible spellings like shi/si, chi/ti, tsu/tu, wa/ha, and small っ doubling are accepted.'
              : 'Pick a sentence track below. English meanings stay visible, and you can press Tab anytime to toggle the reading hint.'}
          </p>
        </div>

        <div
          className="flex items-center gap-4 text-xs font-semibold tabular-nums whitespace-nowrap"
          style={{ color: theme.subtext }}
        >
          <span>
            Best WPM <strong style={{ color: theme.fg }}>{profile.typing_best_wpm ?? 0}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Best Streak <strong style={{ color: theme.fg }}>{profile.typing_best_streak ?? 0}</strong>
          </span>
          <span aria-hidden="true">·</span>
          <span>
            Missed Review{' '}
            <strong style={{ color: totalMissed > 0 ? theme.yellow : theme.green }}>
              {totalMissed}
            </strong>
          </span>
        </div>
      </div>

      {/* Mode grid — single-level elevation, clean metadata */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          view === 'root' ? 'md:grid-cols-2' : 'md:grid-cols-3'
        }`}
      >
        {cards.map((card) => (
          <div
            key={card.id}
            className="rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors duration-150"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border,
            }}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex items-center justify-center w-8 h-8 rounded-xl border"
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                      color: card.accentColor,
                    }}
                  >
                    {card.icon}
                  </span>
                  <div>
                    <div
                      className="text-[11px] font-semibold tracking-wider tabular-nums"
                      style={{ color: theme.subtext }}
                    >
                      {card.number}
                    </div>
                    <h3 className="text-base font-bold leading-snug" style={{ color: theme.fg }}>
                      {card.title}
                    </h3>
                  </div>
                </div>
                <span
                  className="text-sm font-medium shrink-0 text-right"
                  style={{ color: card.accentColor }}
                >
                  {card.jpSample}
                </span>
              </div>

              <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
                {card.description}
              </p>

              <div
                className="text-[11px] font-medium tabular-nums"
                style={{ color: theme.subtext }}
              >
                {card.meta}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={card.onClick}
                className="kf-btn flex-1 inline-flex items-center justify-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: card.accentColor,
                  color: '#ffffff',
                }}
              >
                <span>{card.id === 'sentences' ? 'Open 3 Modes' : 'Start Typing'}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>

              {card.missedCount && card.missedCount > 0 && card.onRetryMissed ? (
                <button
                  type="button"
                  onClick={card.onRetryMissed}
                  className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2.5 rounded-xl border cursor-pointer whitespace-nowrap tabular-nums"
                  style={{
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                    color: theme.yellow,
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry ({card.missedCount})</span>
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      {/* Subtle note for contextual kanji & romaji tips */}
      <div
        className="rounded-xl border px-4 py-3 text-xs leading-relaxed"
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          color: theme.subtext,
        }}
      >
        <strong style={{ color: theme.fg }}>Tip:</strong> In{' '}
        <span style={{ color: theme.fg }}>Mixed JLPT N5 Sentences</span>, kanji readings follow
        real sentence context (for example <span style={{ color: theme.fg }}>今日 = kyō</span>,{' '}
        <span style={{ color: theme.fg }}>毎日 = mainichi</span>,{' '}
        <span style={{ color: theme.fg }}>一人 = hitori</span>, and particles{' '}
        <span style={{ color: theme.fg }}>は/へ/を</span> accept both spoken and literal romaji).
      </div>
    </div>
  );
};

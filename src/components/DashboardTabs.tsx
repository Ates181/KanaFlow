import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Compass,
  Download,
  HardDrive,
  Headphones,
  Layers,
  Lock,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  N5_CONJUGATION_QUESTIONS,
  N5_CONTEXT_PAIRS,
  N5_COUNTER_QUIZ,
  N5_DIALOGUES,
  N5_GRAMMAR_QUIZ,
  N5_GRAMMAR_STAGES,
  N5_JUKUGO_ITEMS,
  N5_KANJI_STAGES,
  N5_PASSAGES,
  N5_SENTENCES,
  N5_VOCABULARY,
  STAGES,
} from '../data';
import { isCharLearned, isCharStruggling } from '../utils/profile';
import { useOnlineStatus } from '../utils/useOnlineStatus';
import { MusicLoungeTab } from './MusicLoungeTab';
import { TypingHubTab } from './TypingHubTab';
import type { VersionStatusInfo } from './UpdateModal';
import type {
  BackgroundAudioMode,
  DashboardTab,
  ThemeKey,
  ThemePalette,
  TypingMode,
  UserProfile,
} from '../types';
import type { MixedPoolItem } from './MixedDrillView';

interface SelectableCharEntry {
  id: string;
  prompt: string;
  sub: string;
  ans: string;
  category: 'hiragana' | 'katakana' | 'kanji';
  struggling: boolean;
}

interface DashboardTabsProps {
  activeTab: DashboardTab;
  profile: UserProfile;
  theme: ThemePalette;
  hardMode: boolean;
  reverseMode: boolean;
  vocabReverse: boolean;
  mixIncHira: boolean;
  mixIncKata: boolean;
  mixIncKanji: boolean;
  onSetHardMode: (val: boolean) => void;
  onSetReverseMode: (val: boolean) => void;
  onSetVocabReverse: (val: boolean) => void;
  onSetMixIncHira: (val: boolean) => void;
  onSetMixIncKata: (val: boolean) => void;
  onSetMixIncKanji: (val: boolean) => void;
  onManualUnlockStage: (stageIdx: number) => void;
  onStartKanaLesson: (stageIdx: number) => void;
  onStartKanaDrill: (stageIdx: number) => void;
  onStartVocab: (filter: 'hiragana' | 'katakana' | 'all') => void;
  onStartGrammarLesson: (stageIdx: number) => void;
  onStartGrammarQuiz: () => void;
  onStartKanjiLesson: (stageIdx: number) => void;
  onStartKanjiDrill: (stageIdx: number) => void;
  onStartReading: (mode: 'sentences' | 'dialogues') => void;
  onStartContextQuiz: () => void;
  onStartPassages: () => void;
  onStartConjugation: () => void;
  onStartCounters: () => void;
  onStartJukugo: () => void;
  onStartMockExam: () => void;
  onStartMixedDrill: (pool: MixedPoolItem[]) => void;
  onStartTyping: (mode: TypingMode, retryMissedOnly?: boolean) => void;
  onSetTheme: (mode: ThemeKey) => void;
  onSetThreshold: (val: number) => void;
  onToggleSound: () => void;
  onUpdateMusicPrefs: (patch: Partial<UserProfile>) => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onUpdateUsername: (name: string) => void;
  onShowAnalytics: () => void;
  onResetProfile: () => void;
  onToast: (msg: string, color?: 'red' | 'green' | 'yellow' | 'accent') => void;
  versionInfo: VersionStatusInfo;
  onCheckVersion: () => void;
  onOpenUpdater: () => void;
}

export const DashboardTabs: React.FC<DashboardTabsProps> = (props) => {
  const { activeTab, profile, theme } = props;
  const [nameInput, setNameInput] = useState(profile.username);
  const [confirmReset, setConfirmReset] = useState(false);
  const isOnline = useOnlineStatus();

  const learnedCharEntries = useMemo<SelectableCharEntry[]>(() => {
    const out: SelectableCharEntry[] = [];
    for (const st of STAGES) {
      const cat = st.type;
      const tag = cat === 'hiragana' ? 'Hiragana' : 'Katakana';
      for (const [ch, rom] of Object.entries(st.chars)) {
        if (isCharLearned(profile, ch)) {
          out.push({
            id: `${cat}:${ch}`,
            prompt: ch,
            sub: rom,
            ans: `${rom}  [${tag}]`,
            category: cat,
            struggling: isCharStruggling(profile, ch),
          });
        }
      }
    }
    const masteredSet = new Set(profile.kanji_mastered);
    for (const ks of N5_KANJI_STAGES) {
      for (const it of ks.items) {
        if (masteredSet.has(it.kanji)) {
          out.push({
            id: `kanji:${it.kanji}`,
            prompt: it.kanji,
            sub: it.romaji,
            ans: `${it.romaji} (${it.meaning})`,
            category: 'kanji',
            struggling: false,
          });
        }
      }
    }
    return out;
  }, [profile]);

  if (activeTab === 'music') {
    return (
      <MusicLoungeTab
        profile={profile}
        theme={theme}
        onUpdateProfile={props.onUpdateProfile}
        onToast={props.onToast}
      />
    );
  }

  if (activeTab === 'lessons') {
    return (
      <div className="kf-view-enter space-y-3">
        <div
          className="rounded-2xl border px-5 py-3 text-xs font-semibold"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.accent }}
        >
          Start from scratch with Stage 1 (Hiragana) &amp; Stage 6 (Katakana). Master chars under{' '}
          {profile.mastery_threshold}s or finish lessons to unlock the next stages.
        </div>

        <div className="space-y-2">
          {STAGES.map((st, idx) => {
            const isOpen = profile.unlocked_stages.includes(idx);
            const rowBg = isOpen ? theme.card : theme.surface;
            const rowFg = isOpen ? theme.fg : theme.subtext;

            return (
              <React.Fragment key={st.id}>
                {idx === 0 && (
                  <div className="text-xs font-bold pt-1 pb-0.5" style={{ color: theme.green }}>
                    Track A: Hiragana Path (Stages 1–5)
                  </div>
                )}
                {idx === 5 && (
                  <div className="text-xs font-bold pt-3 pb-0.5" style={{ color: theme.yellow }}>
                    Track B: Katakana Path (Stages 6–10)
                  </div>
                )}
                <div
                  className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 transition-colors"
                  style={{ backgroundColor: rowBg, borderColor: theme.border }}
                >
                  <span className="text-sm font-bold tabular-nums" style={{ color: rowFg }}>
                    {st.title} ({Object.keys(st.chars).length} chars)
                  </span>
                  <div className="flex items-center gap-2">
                    {isOpen ? (
                      <>
                        <button
                          type="button"
                          onClick={() => props.onStartKanaLesson(idx)}
                          className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
                          style={{ backgroundColor: theme.accent, color: '#ffffff' }}
                        >
                          Learn Lesson
                        </button>
                        <button
                          type="button"
                          onClick={() => props.onStartKanaDrill(idx)}
                          className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
                          style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
                        >
                          Speed Drill
                        </button>
                      </>
                    ) : (
                      <>
                        <span
                          className="inline-flex items-center gap-1 text-xs font-semibold mr-1"
                          style={{ color: theme.subtext }}
                        >
                          <Lock className="w-3.5 h-3.5" />
                          Locked
                        </span>
                        <button
                          type="button"
                          onClick={() => props.onManualUnlockStage(idx)}
                          className="kf-btn text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer"
                          style={{
                            backgroundColor: theme.btn_active,
                            borderColor: theme.border,
                            color: theme.yellow,
                          }}
                        >
                          Unlock Now
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === 'words') {
    const unlocked = profile.unlocked_stages;
    const hWords = N5_VOCABULARY.filter((w) => unlocked.includes(w.req_stage) && w.type === 'hiragana');
    const kWords = N5_VOCABULARY.filter((w) => unlocked.includes(w.req_stage) && w.type === 'katakana');
    const allUnlocked = N5_VOCABULARY.filter((w) => unlocked.includes(w.req_stage));
    const totH = N5_VOCABULARY.filter((w) => w.type === 'hiragana').length;
    const totK = N5_VOCABULARY.filter((w) => w.type === 'katakana').length;

    return (
      <div
        className="kf-view-enter rounded-2xl border p-7"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <h2 className="text-xl font-bold mb-2" style={{ color: theme.fg }}>
          JLPT N5 Complete Vocabulary Trainer ({totH + totK} Core Words)
        </h2>
        <p className="text-sm mb-4 leading-relaxed tabular-nums" style={{ color: theme.subtext }}>
          Currently Unlocked: {hWords.length} / {totH} Hiragana Words · {kWords.length} / {totK} Katakana Words
          <br />
          Mastered So Far: {profile.vocab_mastered.length} / {totH + totK} words (unlocks automatically as you progress through Kana stages).
        </p>

        <label className="inline-flex items-center gap-2 text-sm font-semibold mb-5 cursor-pointer" style={{ color: theme.accent }}>
          <input
            type="checkbox"
            checked={props.vocabReverse}
            onChange={(e) => props.onSetVocabReverse(e.target.checked)}
          />
          <span>Reverse Recall Mode (Show English Meaning → Pick the Japanese Word)</span>
        </label>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => props.onStartVocab('hiragana')}
            className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Hiragana Words ({hWords.length}) ▶
          </button>
          <button
            type="button"
            onClick={() => props.onStartVocab('katakana')}
            className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl border cursor-pointer tabular-nums"
            style={{
              backgroundColor: kWords.length > 0 ? theme.yellow : theme.btn_bg,
              borderColor: theme.border,
              color: kWords.length > 0 ? '#1e1e2e' : theme.subtext,
            }}
          >
            Katakana Words ({kWords.length}) ▶
          </button>
          <button
            type="button"
            onClick={() => props.onStartVocab('all')}
            className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Mix All Unlocked ({allUnlocked.length}) ▶
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'grammar') {
    return (
      <div className="kf-view-enter space-y-3">
        <div
          className="rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: theme.card, borderColor: theme.border }}
        >
          <span className="text-sm font-semibold tabular-nums" style={{ color: theme.accent }}>
            JLPT N5 Grammar &amp; Particles · Exam Quiz Progress: {profile.grammar_mastered.length} / {N5_GRAMMAR_QUIZ.length} Mastered
          </span>
          <button
            type="button"
            onClick={props.onStartGrammarQuiz}
            className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Particle &amp; Grammar Exam Quiz ({N5_GRAMMAR_QUIZ.length} Qs) ▶
          </button>
        </div>

        <div className="space-y-2">
          {N5_GRAMMAR_STAGES.map((gStage, idx) => {
            const donePts = profile.grammar_progress[String(idx)] ?? 0;
            const totPts = gStage.items.length;
            const completed = donePts >= totPts;
            return (
              <div
                key={gStage.id}
                className="rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                style={{ backgroundColor: theme.card, borderColor: theme.border }}
              >
                <span className="text-sm font-bold" style={{ color: theme.fg }}>
                  {gStage.title}
                </span>
                <div className="flex items-center gap-3">
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: completed ? theme.green : theme.subtext }}
                  >
                    {completed ? 'Completed ✓' : `${donePts}/${totPts} studied`}
                  </span>
                  <button
                    type="button"
                    onClick={() => props.onStartGrammarLesson(idx)}
                    className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                    style={{ backgroundColor: theme.accent, color: '#ffffff' }}
                  >
                    Study Grammar ▶
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeTab === 'kanji') {
    return (
      <div className="kf-view-enter space-y-3">
        <div
          className="rounded-2xl border px-5 py-3 text-xs font-semibold"
          style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.purple }}
        >
          Master all 110 JLPT N5 Kanji: 5-Kanji micro-lessons + 30-question Speed Checks &amp; Full Stage Speed Drills.
        </div>

        <div className="space-y-2">
          {N5_KANJI_STAGES.map((kStage, idx) => (
            <div
              key={kStage.id}
              className="rounded-2xl border px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
              style={{ backgroundColor: theme.card, borderColor: theme.border }}
            >
              <span className="text-sm font-bold" style={{ color: theme.fg }}>
                {kStage.title}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => props.onStartKanjiLesson(idx)}
                  className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                  style={{ backgroundColor: theme.purple, color: '#1e1e2e' }}
                >
                  Learn Kanji (5-Chunks)
                </button>
                <button
                  type="button"
                  onClick={() => props.onStartKanjiDrill(idx)}
                  className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
                  style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
                >
                  Kanji Speed Drill
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeTab === 'reading') {
    return (
      <div
        className="kf-view-enter rounded-2xl border p-7"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <h2 className="text-xl font-bold mb-2" style={{ color: theme.fg }}>
          JLPT N5 Reading Comprehension, Dialogues &amp; Context Traps
        </h2>
        <p className="text-sm mb-6 leading-relaxed tabular-nums" style={{ color: theme.subtext }}>
          Practice translating real N5 sentences and dialogues with toggleable Furigana, avoid Kanji reading traps,
          and solve full JLPT N5 Dokkai Reading Comprehension Passages with exam questions.
          <br />
          <br />
          Progress: {profile.sentences_mastered.length}/{N5_SENTENCES.length} Sentences ·{' '}
          {profile.dialogues_mastered.length}/{N5_DIALOGUES.length} Dialogues ·{' '}
          {profile.context_mastered.length}/{N5_CONTEXT_PAIRS.length} Context ·{' '}
          {profile.passages_mastered.length}/{N5_PASSAGES.length} Exam Passages
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => props.onStartReading('sentences')}
            className="kf-btn text-sm font-semibold px-4 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Sentences ({N5_SENTENCES.length}) ▶
          </button>
          <button
            type="button"
            onClick={() => props.onStartReading('dialogues')}
            className="kf-btn text-sm font-semibold px-4 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.purple, color: '#1e1e2e' }}
          >
            Dialogues ({N5_DIALOGUES.length}) ▶
          </button>
          <button
            type="button"
            onClick={props.onStartContextQuiz}
            className="kf-btn text-sm font-semibold px-4 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.yellow, color: '#1e1e2e' }}
          >
            Context Quiz ({N5_CONTEXT_PAIRS.length}) ▶
          </button>
          <button
            type="button"
            onClick={props.onStartPassages}
            className="kf-btn text-sm font-semibold px-4 py-3 rounded-xl cursor-pointer tabular-nums"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Exam Passages / Dokkai ({N5_PASSAGES.length}) ▶
          </button>
        </div>
      </div>
    );
  }

  if (activeTab === 'n5plus') {
    const cards = [
      {
        title: 'Verb & Adjective Conjugation Trainer',
        desc: 'Master ます / ません / ました / ない / た / て-forms for Ru-verbs, U-verbs, irregular する・来る, and い・な adjectives.',
        stat: `${profile.conjugation_mastered.length} / ${N5_CONJUGATION_QUESTIONS.length} mastered`,
        btnLabel: 'Start Conjugation Drill',
        accent: theme.accent,
        fg: '#ffffff',
        icon: Sparkles,
        onClick: props.onStartConjugation,
      },
      {
        title: 'Numbers, Counters, Calendar Dates & Time',
        desc: 'Essential irregular N5 readings: 〜つ, 〜人, 〜本, 〜枚, 〜冊, 〜匹, 〜台, hours (よじ・しちじ・くじ), and calendar days (ついたち〜はつか).',
        stat: `${profile.counters_mastered.length} / ${N5_COUNTER_QUIZ.length} quiz items mastered`,
        btnLabel: 'Study Counters & Quiz',
        accent: theme.yellow,
        fg: '#1e1e2e',
        icon: CalendarClock,
        onClick: props.onStartCounters,
      },
      {
        title: 'Kanji Compound Words (熟語 Jukugo)',
        desc: 'Learn how N5 Kanji combine into high-frequency compound words like 日本語, 学生, 電車, 午前, 図書館, and 買い物.',
        stat: `${profile.jukugo_mastered.length} / ${N5_JUKUGO_ITEMS.length} compounds practiced`,
        btnLabel: 'Practice Jukugo',
        accent: theme.purple,
        fg: '#1e1e2e',
        icon: Layers,
        onClick: props.onStartJukugo,
      },
      {
        title: 'Full JLPT N5 Simulation Mock Exam',
        desc: 'Timed 25-question non-listening exam combining Kanji/Vocab, Grammar/Conjugation/Counters, and Dokkai Reading with section breakdown.',
        stat: profile.mock_exam_best > 0 ? `Personal Best: ${profile.mock_exam_best}%` : 'Pass threshold: 70%',
        btnLabel: 'Launch Mock Exam',
        accent: theme.green,
        fg: '#1e1e2e',
        icon: Award,
        onClick: props.onStartMockExam,
      },
    ];

    return (
      <div className="kf-view-enter grid grid-cols-1 md:grid-cols-2 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="rounded-2xl border p-6 flex flex-col justify-between gap-4"
              style={{ backgroundColor: theme.card, borderColor: theme.border }}
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <Icon className="w-5 h-5 shrink-0" style={{ color: c.accent }} />
                  <h3 className="text-base font-bold" style={{ color: theme.fg }}>
                    {c.title}
                  </h3>
                </div>
                <p className="text-xs leading-relaxed mb-3" style={{ color: theme.subtext }}>
                  {c.desc}
                </p>
                <div className="text-xs font-semibold tabular-nums" style={{ color: c.accent }}>
                  {c.stat}
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={c.onClick}
                  className="kf-btn text-xs font-semibold px-4 py-2.5 rounded-xl cursor-pointer"
                  style={{ backgroundColor: c.accent, color: c.fg }}
                >
                  {c.btnLabel} ▶
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeTab === 'mixed') {
    const visibleEntries = learnedCharEntries.filter((entry) => {
      if (entry.category === 'hiragana') return props.mixIncHira;
      if (entry.category === 'katakana') return props.mixIncKata;
      return props.mixIncKanji;
    });

    const allVisibleIds = visibleEntries.map((e) => e.id);
    const activeSelectionSet = new Set<string>(
      profile.mixed_selected_chars === null
        ? allVisibleIds
        : profile.mixed_selected_chars.filter((id) => visibleEntries.some((v) => v.id === id))
    );

    const setSelectedIds = (nextIds: string[]) => {
      props.onUpdateProfile((prev) => ({
        ...prev,
        mixed_selected_chars: Array.from(new Set(nextIds)),
      }));
    };

    const toggleSingleChar = (id: string) => {
      const next = new Set(activeSelectionSet);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      setSelectedIds(Array.from(next));
    };

    const selectedEntries = visibleEntries.filter((e) => activeSelectionSet.has(e.id));

    const hiraEntries = visibleEntries.filter((e) => e.category === 'hiragana');
    const kataEntries = visibleEntries.filter((e) => e.category === 'katakana');
    const kanjiEntries = visibleEntries.filter((e) => e.category === 'kanji');

    const renderGroup = (title: string, color: string, items: SelectableCharEntry[]) => {
      if (items.length === 0) return null;
      return (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold" style={{ color }}>
            <span>
              {title} ({items.filter((i) => activeSelectionSet.has(i.id)).length}/{items.length} selected)
            </span>
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-1.5">
            {items.map((item) => {
              const selected = activeSelectionSet.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleSingleChar(item.id)}
                  className="kf-btn relative rounded-xl border px-1.5 py-2 flex flex-col items-center justify-center cursor-pointer transition-colors"
                  style={{
                    backgroundColor: selected ? theme.accent : theme.btn_bg,
                    borderColor: selected ? theme.accent : item.struggling ? theme.yellow : theme.border,
                    color: selected ? '#ffffff' : theme.fg,
                  }}
                  title={`${item.prompt} (${item.sub})${item.struggling ? ' · Needs review' : ''}`}
                >
                  {item.struggling && !selected && (
                    <span
                      className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: theme.yellow }}
                    />
                  )}
                  <span className="text-base font-bold leading-tight">{item.prompt}</span>
                  <span className="text-[10px] opacity-80 leading-tight truncate max-w-full">
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      );
    };

    return (
      <div
        className="kf-view-enter rounded-2xl border p-6 space-y-5"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold mb-1" style={{ color: theme.fg }}>
              Custom Speed Drill (Pick Exact Characters)
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
              All learned Hiragana, Katakana, and Mastered N5 Kanji appear below. Click individual characters
              to focus purely on tricky ones (minimum 4 selected).
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              if (selectedEntries.length < 4) {
                props.onToast('Select at least 4 learned characters to launch the drill!', 'yellow');
                return;
              }
              const pool: MixedPoolItem[] = selectedEntries.map((e) => ({
                prompt: e.prompt,
                ans: e.ans,
              }));
              props.onStartMixedDrill(pool);
            }}
            className="kf-btn text-sm font-semibold px-5 py-3 rounded-xl cursor-pointer tabular-nums shrink-0"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            Start Custom Drill ({selectedEntries.length}) ▶
          </button>
        </div>

        {/* Category toggles & quick selection actions */}
        <div
          className="rounded-xl border p-3.5 flex flex-wrap items-center justify-between gap-3"
          style={{ backgroundColor: theme.surface, borderColor: theme.border }}
        >
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.green }}>
              <input
                type="checkbox"
                checked={props.mixIncHira}
                onChange={(e) => props.onSetMixIncHira(e.target.checked)}
              />
              <span>Hiragana</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.yellow }}>
              <input
                type="checkbox"
                checked={props.mixIncKata}
                onChange={(e) => props.onSetMixIncKata(e.target.checked)}
              />
              <span>Katakana</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.purple }}>
              <input
                type="checkbox"
                checked={props.mixIncKanji}
                onChange={(e) => props.onSetMixIncKanji(e.target.checked)}
              />
              <span>Mastered Kanji</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(allVisibleIds)}
              className="kf-btn text-[11px] font-semibold px-3 py-1.5 rounded-lg border cursor-pointer"
              style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.fg }}
            >
              Select All ({allVisibleIds.length})
            </button>
            <button
              type="button"
              onClick={() => {
                const struggling = visibleEntries.filter((e) => e.struggling).map((e) => e.id);
                if (struggling.length === 0) {
                  props.onToast('No struggling characters flagged yet — great job!', 'green');
                  return;
                }
                setSelectedIds(struggling);
              }}
              className="kf-btn text-[11px] font-semibold px-3 py-1.5 rounded-lg border cursor-pointer"
              style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.yellow }}
            >
              Struggling Only
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="kf-btn text-[11px] font-semibold px-3 py-1.5 rounded-lg border cursor-pointer"
              style={{ backgroundColor: theme.card, borderColor: theme.border, color: theme.red }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Individual Character Pool */}
        {visibleEntries.length === 0 ? (
          <div
            className="rounded-xl border p-6 text-center text-xs font-medium"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.subtext }}
          >
            Complete a Kana lesson or master characters under Kana (10) / Kanji (110) first so they appear here.
          </div>
        ) : (
          <div className="space-y-4">
            {renderGroup('Learned Hiragana', theme.green, hiraEntries)}
            {renderGroup('Learned Katakana', theme.yellow, kataEntries)}
            {renderGroup('Mastered N5 Kanji', theme.purple, kanjiEntries)}
          </div>
        )}
      </div>
    );
  }

  if (activeTab === 'typing') {
    return (
      <TypingHubTab
        profile={profile}
        theme={theme}
        onStartTyping={props.onStartTyping}
      />
    );
  }

  if (activeTab === 'guide') {
    const steps = [
      ['Step 1: Master Hiragana & Combos (Stages 1–5)', 'Start at Stage 1 and complete all basic, Dakuten, and 33 Yōon combos to reach 100% Hiragana.'],
      ['Step 2: Master Katakana & Combos (Stages 6–10)', 'Start at Stage 6 and complete all Katakana lessons including all 33 Yōon loanword combos.'],
      [`Step 3: Build Core Vocabulary (${N5_VOCABULARY.length} Words)`, 'Practice Hiragana, Katakana, and Mixed N5 words in both Reading and Reverse Recall modes.'],
      ['Step 4: Learn JLPT N5 Grammar & Particles (6 Stages + 35-Q Exam)', 'Master particles (は/が/を/に/で/へ), verb tenses, adjectives, て-form, and pass the 35-Q Exam Quiz.'],
      ['Step 5: Learn All 110 N5 Kanji + Jukugo Compounds', 'Study 5 Kanji at a time with 30-question speed checks, then practice compound words in N5 Plus.'],
      ['Step 6: Master Conjugations, Counters & Calendar Dates', 'Use N5 Plus to lock in verb/adjective conjugations, irregular time (よじ/くじ), counters, and days of the month.'],
      ['Step 7: Reading, Dialogues, Context Traps & Dokkai Passages', 'Read 40 Sentences, 12 Dialogues, 8 Context Traps, and solve all 6 Exam Passages (Furigana ON/OFF).'],
      ['Step 8: Full JLPT N5 Mock Exam & Custom Mixed Speed Drill', 'Pass the 25-question N5 Simulation Exam (70%+) and use Custom Speed Drill for exam-level reflex speed!'],
    ];

    return (
      <div
        className="kf-view-enter rounded-2xl border p-6 space-y-2.5"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Compass className="w-5 h-5" style={{ color: theme.accent }} />
          <h2 className="text-lg font-bold" style={{ color: theme.accent }}>
            Complete Zero-to-JLPT N5 Roadmap (Step-by-Step Study Guide)
          </h2>
        </div>
        {steps.map(([title, desc]) => (
          <div
            key={title}
            className="rounded-xl border px-4 py-3"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}
          >
            <div className="text-sm font-bold" style={{ color: theme.green }}>
              {title}
            </div>
            <div className="text-xs mt-0.5 leading-relaxed" style={{ color: theme.fg }}>
              {desc}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Settings tab
  const hReady = profile.unlocked_stages.includes(4);
  const kReady = profile.unlocked_stages.includes(9);
  const readyTxt = hReady && kReady ? 'Hiragana & Katakana' : hReady ? 'Hiragana' : 'Katakana';

  const bgModes: { id: BackgroundAudioMode; label: string; desc: string }[] = [
    { id: 'keep', label: 'Keep Playing', desc: 'Music stays at normal volume in background' },
    { id: 'pause', label: 'Pause & Resume', desc: 'Automatically pauses when minimized/hidden and resumes on return' },
    { id: 'duck', label: 'Lower Volume (25%)', desc: 'Softly ducks background music volume when switching away' },
  ];

  return (
    <div
      className="kf-view-enter rounded-2xl border p-6 space-y-6"
      style={{ backgroundColor: theme.card, borderColor: theme.border }}
    >
      {/* Profile Name */}
      <div>
        <div className="text-sm font-bold mb-2" style={{ color: theme.fg }}>
          Profile Username
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="px-3.5 py-2 rounded-xl border text-sm outline-none"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
          />
          <button
            type="button"
            onClick={() => props.onUpdateUsername(nameInput)}
            className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Save Name ✓
          </button>
        </div>
      </div>

      {/* Appearance */}
      <div>
        <div className="text-sm font-bold mb-2" style={{ color: theme.fg }}>
          Appearance &amp; Display
        </div>
        <div className="flex flex-wrap gap-2">
          {([
            ['Washi Warm', 'washi'],
            ['Light', 'light'],
            ['Dark', 'dark'],
            ['OLED Black', 'oled'],
          ] as [string, ThemeKey][]).map(([label, key]) => {
            const active = profile.theme === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => props.onSetTheme(key)}
                className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl border cursor-pointer"
                style={{
                  backgroundColor: active ? theme.accent : theme.btn_bg,
                  borderColor: theme.border,
                  color: active ? '#ffffff' : theme.fg,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Software Updates (GitHub: Ates181/KanaFlow) */}
      <div className="space-y-3 pt-2 border-t" style={{ borderColor: theme.border }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold" style={{ color: theme.fg }}>
            <Download className="w-4 h-4" style={{ color: theme.accent }} />
            <span>KanaFlow Updates (GitHub: Ates181/KanaFlow)</span>
          </div>
          <span
            className="text-xs font-semibold tabular-nums"
            style={{
              color:
                props.versionInfo.status === 'update_available'
                  ? theme.yellow
                  : props.versionInfo.status === 'up_to_date'
                    ? theme.green
                    : theme.subtext,
            }}
          >
            {props.versionInfo.status === 'checking' && 'Checking GitHub...'}
            {props.versionInfo.status === 'up_to_date' &&
              `${props.versionInfo.localVersion} · Up to date ✓`}
            {props.versionInfo.status === 'update_available' &&
              `Update available: ${props.versionInfo.remoteVersion}`}
            {props.versionInfo.status === 'not_found' &&
              `${props.versionInfo.localVersion} · Repo version.txt not uploaded yet`}
            {props.versionInfo.status === 'offline' &&
              `${props.versionInfo.localVersion} · Offline (Check unavailable)`}
          </span>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: theme.subtext }}>
          Checks the latest version on GitHub at startup and downloads new releases into this local folder while keeping your profile intact.
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={props.versionInfo.status === 'checking'}
            onClick={props.onCheckVersion}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl border cursor-pointer disabled:opacity-60"
            style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${props.versionInfo.status === 'checking' ? 'animate-spin' : ''}`} />
            Check for Updates
          </button>

          <button
            type="button"
            onClick={props.onOpenUpdater}
            className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
            style={{
              backgroundColor:
                props.versionInfo.status === 'update_available' ? theme.green : theme.accent,
              color: props.versionInfo.status === 'update_available' ? '#1e1e2e' : '#ffffff',
            }}
          >
            <Download className="w-3.5 h-3.5" />
            {props.versionInfo.status === 'update_available'
              ? `Download ${props.versionInfo.remoteVersion}`
              : 'Download Latest Version'}
          </button>
        </div>
      </div>

      {/* Background Audio & Lofi Player Controls */}
      <div className="space-y-3 pt-2 border-t" style={{ borderColor: theme.border }}>
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: theme.fg }}>
          <Headphones className="w-4 h-4" style={{ color: theme.accent }} />
          <span>Lofi Music &amp; Background Audio Behavior</span>
        </div>

        <div className="flex flex-wrap gap-5">
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.fg }}>
            <input
              type="checkbox"
              checked={profile.music_enabled}
              onChange={(e) => props.onUpdateMusicPrefs({ music_enabled: e.target.checked })}
            />
            <span>Enable Built-In Offline Lofi Player</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.fg }}>
            <input
              type="checkbox"
              checked={profile.music_mute_in_study}
              onChange={(e) => props.onUpdateMusicPrefs({ music_mute_in_study: e.target.checked })}
            />
            <span>Auto-Pause Music During Study Drills</span>
          </label>
        </div>

        <div>
          <div className="text-xs font-semibold mb-1.5" style={{ color: theme.subtext }}>
            When KanaFlow moves to background (tab hidden / window unfocused):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {bgModes.map((m) => {
              const active = profile.background_audio_mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => props.onUpdateMusicPrefs({ background_audio_mode: m.id })}
                  className="kf-btn text-left p-3 rounded-xl border cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.accent : theme.btn_bg,
                    borderColor: theme.border,
                    color: active ? '#ffffff' : theme.fg,
                  }}
                >
                  <div className="text-xs font-bold">{m.label}</div>
                  <div className="text-[11px] opacity-80 mt-0.5 leading-snug">{m.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="rounded-xl border p-3" style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5 tabular-nums">
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.fg }}>
                <Volume2 className="w-3.5 h-3.5" />
                Menu Volume
              </span>
              <span style={{ color: theme.accent }}>{profile.music_menu_vol}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={profile.music_menu_vol}
              onChange={(e) => props.onUpdateMusicPrefs({ music_menu_vol: Number(e.target.value) })}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="rounded-xl border p-3" style={{ backgroundColor: theme.btn_bg, borderColor: theme.border }}>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5 tabular-nums">
              <span className="inline-flex items-center gap-1.5" style={{ color: theme.fg }}>
                <Volume2 className="w-3.5 h-3.5" />
                Study Session Volume
              </span>
              <span style={{ color: theme.green }}>{profile.music_study_vol}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={profile.music_study_vol}
              onChange={(e) => props.onUpdateMusicPrefs({ music_study_vol: Number(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Drill Modes & SFX */}
      <div className="space-y-2 pt-2 border-t" style={{ borderColor: theme.border }}>
        <div className="text-sm font-bold" style={{ color: theme.fg }}>
          Drill Modes &amp; Sound Effects
        </div>
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.accent }}>
          <input
            type="checkbox"
            checked={props.reverseMode}
            onChange={(e) => props.onSetReverseMode(e.target.checked)}
          />
          <span>Reverse Mode (Show Romaji &lsquo;su&rsquo; → Pick Kana &lsquo;す&rsquo;)</span>
        </label>
        <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.fg }}>
          <input
            type="checkbox"
            checked={profile.sound}
            onChange={props.onToggleSound}
          />
          <span>Subtle Key &amp; Feedback Sound Effects</span>
        </label>
        {hReady || kReady ? (
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer" style={{ color: theme.red }}>
            <input
              type="checkbox"
              checked={props.hardMode}
              onChange={(e) => props.onSetHardMode(e.target.checked)}
            />
            <span>Hard Mode (Look-Alike Traps Active for: {readyTxt})</span>
          </label>
        ) : (
          <div className="text-xs font-semibold" style={{ color: theme.subtext }}>
            Hard Mode unlocks when all Hiragana OR Katakana stages are completed.
          </div>
        )}
      </div>

      {/* Mastery Speed Threshold */}
      <div>
        <div className="text-sm font-bold mb-2" style={{ color: theme.fg }}>
          Target Mastery Speed Threshold
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ['Relaxed (3.0s)', 3.0],
            ['Standard (2.2s)', 2.2],
            ['Fast Reflex (1.5s)', 1.5],
          ].map(([label, sec]) => {
            const active = Math.abs(profile.mastery_threshold - (sec as number)) < 0.1;
            return (
              <button
                key={String(sec)}
                type="button"
                onClick={() => props.onSetThreshold(sec as number)}
                className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl border cursor-pointer tabular-nums"
                style={{
                  backgroundColor: active ? theme.green : theme.btn_bg,
                  borderColor: theme.border,
                  color: active ? '#1e1e2e' : theme.fg,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Local Offline Storage Info */}
      <div className="pt-2 border-t space-y-2.5" style={{ borderColor: theme.border }}>
        <div className="flex items-center gap-2 text-sm font-bold" style={{ color: theme.fg }}>
          <HardDrive className="w-4 h-4" style={{ color: theme.green }} />
          <span>100% Local &amp; Offline App Storage</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium" style={{ color: theme.subtext }}>
            <CheckCircle2 className="w-3.5 h-3.5" style={{ color: theme.green }} />
            <span>
              All curriculum, audio, and progress live locally on this device ({isOnline ? 'Local Cache Ready' : 'Running Offline'})
            </span>
          </div>
          <span className="text-xs font-medium" style={{ color: theme.green }}>
            Standalone Desktop Mode ✓
          </span>
        </div>
      </div>

      {/* Analytics & Reset */}
      <div className="pt-2 border-t flex flex-wrap items-center gap-3" style={{ borderColor: theme.border }}>
        <button
          type="button"
          onClick={props.onShowAnalytics}
          className="kf-btn inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
          style={{ backgroundColor: theme.accent, color: '#ffffff' }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          Progress Chart
        </button>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="kf-btn text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.red, color: '#ffffff' }}
          >
            Reset Local Progress
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold" style={{ color: theme.red }}>
              Clear all saved progress?
            </span>
            <button
              type="button"
              onClick={() => {
                setConfirmReset(false);
                props.onResetProfile();
              }}
              className="kf-btn text-xs font-semibold px-3 py-1.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.red, color: '#ffffff' }}
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="kf-btn text-xs font-semibold px-3 py-1.5 rounded-xl border cursor-pointer"
              style={{ backgroundColor: theme.btn_bg, borderColor: theme.border, color: theme.fg }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export type ThemeKey = 'light' | 'dark' | 'oled' | 'washi';

export type BackgroundAudioMode = 'keep' | 'pause' | 'duck';

export interface ThemePalette {
  bg: string;
  surface: string;
  card: string;
  fg: string;
  btn_bg: string;
  btn_fg: string;
  btn_active: string;
  border: string;
  accent: string;
  green: string;
  red: string;
  yellow: string;
  purple: string;
  subtext: string;
}

export type DashboardTab =
  | 'lessons'
  | 'words'
  | 'grammar'
  | 'kanji'
  | 'reading'
  | 'n5plus'
  | 'mixed'
  | 'typing'
  | 'music'
  | 'guide'
  | 'settings';

export interface CharStats {
  times: number[];
  errors: number;
  streak_ok?: number;
}

export interface HistoryEntry {
  date: string;
  avg_time: number;
}

export interface UserProfile {
  username: string;
  theme: ThemeKey;
  sound: boolean;
  furigana: boolean;
  music_enabled: boolean;
  music_mute_in_study: boolean;
  music_menu_vol: number;
  music_study_vol: number;
  background_audio_mode: BackgroundAudioMode;
  active_playlist_id: string;
  playlist_custom_chapters: Record<string, string>;
  mixed_selected_chars: string[] | null;
  streak: number;
  last_active_date: string;
  mastery_threshold: number;
  unlocked_stages: number[];
  learned_chars: string[];
  lesson_progress: Record<string, number>;
  kanji_progress: Record<string, number>;
  stats: Record<string, CharStats>;
  kanji_mastered: string[];
  vocab_mastered: string[];
  grammar_mastered: number[];
  grammar_progress: Record<string, number>;
  sentences_mastered: number[];
  dialogues_mastered: number[];
  context_mastered: number[];
  passages_mastered: number[];
  conjugation_mastered: number[];
  counters_mastered: number[];
  jukugo_mastered: number[];
  mock_exam_best: number;
  history: HistoryEntry[];
  typing_missed_ids?: string[];
  typing_best_wpm?: number;
  typing_best_streak?: number;
}

export interface KanaStage {
  id: number;
  type: 'hiragana' | 'katakana';
  title: string;
  chars: Record<string, string>;
}

export interface VocabItem {
  word: string;
  romaji: string;
  meaning: string;
  type: 'hiragana' | 'katakana';
  req_stage: number;
}

export interface KanjiItem {
  kanji: string;
  romaji: string;
  meaning: string;
  hint: string;
}

export interface KanjiStage {
  id: number;
  title: string;
  items: KanjiItem[];
}

export interface GrammarRule {
  pattern: string;
  title: string;
  explanation: string;
  example_jp: string;
  example_romaji: string;
  example_en: string;
  tip: string;
}

export interface GrammarStage {
  id: number;
  title: string;
  items: GrammarRule[];
}

export interface GrammarQuizItem {
  jp: string;
  en: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface SentenceItem {
  jp: string;
  romaji: string;
  en: string;
  note?: string;
}

export interface DialogueItem {
  title: string;
  lines: string[];
  romaji: string;
  en: string;
  question?: string;
}

export interface ContextPairItem {
  target: string;
  sentence_a: string;
  reading_a: string;
  en_a: string;
  sentence_b: string;
  reading_b: string;
  en_b: string;
  tip: string;
}

export interface PassageQuestion {
  q: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface PassageItem {
  title: string;
  lines: string[];
  en: string;
  questions: PassageQuestion[];
}

export interface PlaylistChapter {
  index: number;
  startSec: number;
  title: string;
  color: string;
}

export interface PlaylistDefinition {
  id: string;
  name: string;
  subtitle: string;
  expectedFolder: string;
  expectedFile: string;
  accentColor: string;
  sceneImage: string;
  chapters: PlaylistChapter[];
}

export interface ConjugationQuestion {
  base: string;
  reading: string;
  meaning: string;
  targetForm: string;
  prompt: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface CounterLessonItem {
  category: string;
  counter: string;
  usage: string;
  examples: { num: string; jp: string; romaji: string; note?: string }[];
}

export interface CounterQuizItem {
  q: string;
  en: string;
  options: string[];
  answer: string;
  explain: string;
}

export interface JukugoItem {
  word: string;
  reading: string;
  romaji: string;
  meaning: string;
  kanjiFocus: string;
  exampleJp: string;
  exampleEn: string;
}

export type TypingMode =
  | 'hiragana'
  | 'katakana'
  | 'kanji'
  | 'sentence_hiragana'
  | 'sentence_katakana'
  | 'sentence_mixed';

export interface TypingSegment {
  text: string;
  reading: string;
  accepted: string[];
  isPunctuation?: boolean;
}

export interface TypingItem {
  id: string;
  mode: TypingMode;
  display: string;
  primaryRomaji: string;
  meaning?: string;
  hint?: string;
  tag?: string;
  segments: TypingSegment[];
}

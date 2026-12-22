import {
  N5_CONTEXT_PAIRS,
  N5_DIALOGUES,
  N5_GRAMMAR_QUIZ,
  N5_KANJI_STAGES,
  N5_PASSAGES,
  N5_SENTENCES,
  N5_VOCABULARY,
  STAGES,
} from '../data';
import { BUILTIN_PLAYLISTS, PLAYLIST_ID_MIGRATION } from '../data/playlists';
import type { ThemeKey, UserProfile } from '../types';

const STORAGE_KEY = 'kanaflow_profile_v1';

export function createDefaultProfile(): UserProfile {
  return {
    username: '',
    theme: 'washi',
    sound: true,
    furigana: true,
    music_enabled: true,
    music_mute_in_study: false,
    music_menu_vol: 80,
    music_study_vol: 35,
    background_audio_mode: 'duck',
    active_playlist_id: 'builtin_rain',
    playlist_custom_chapters: {},
    mixed_selected_chars: null,
    streak: 1,
    last_active_date: '',
    mastery_threshold: 2.2,
    unlocked_stages: [0, 5],
    learned_chars: [],
    lesson_progress: {},
    kanji_progress: {},
    stats: {},
    kanji_mastered: [],
    vocab_mastered: [],
    grammar_mastered: [],
    grammar_progress: {},
    sentences_mastered: [],
    dialogues_mastered: [],
    context_mastered: [],
    passages_mastered: [],
    conjugation_mastered: [],
    counters_mastered: [],
    jukugo_mastered: [],
    mock_exam_best: 0,
    history: [],
    typing_missed_ids: [],
    typing_best_wpm: 0,
    typing_best_streak: 0,
  };
}

function getLocalDateKey(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function updateSoftStreak(profile: UserProfile): UserProfile {
  const today = getLocalDateKey(0);
  const yesterday = getLocalDateKey(-1);
  const lastDay = profile.last_active_date || '';
  let streak = profile.streak || 0;

  if (lastDay === today) {
    return profile;
  }
  if (lastDay === yesterday) {
    streak += 1;
  } else {
    streak = 1;
  }

  return {
    ...profile,
    streak,
    last_active_date: today,
  };
}

export function loadProfile(): UserProfile {
  const defaults = createDefaultProfile();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return updateSoftStreak(defaults);
    const parsed = JSON.parse(raw) as Partial<UserProfile>;

    const rawPlaylistId = parsed.active_playlist_id ?? defaults.active_playlist_id;
    const migratedId = PLAYLIST_ID_MIGRATION[rawPlaylistId] ?? rawPlaylistId;
    const validPlaylistId = BUILTIN_PLAYLISTS.some((p) => p.id === migratedId)
      ? migratedId
      : defaults.active_playlist_id;

    const validThemes: ThemeKey[] = ['light', 'washi', 'dark', 'oled'];
    const theme = parsed.theme && validThemes.includes(parsed.theme) ? parsed.theme : defaults.theme;

    const merged: UserProfile = {
      ...defaults,
      ...parsed,
      theme,
      active_playlist_id: validPlaylistId,
      unlocked_stages:
        Array.isArray(parsed.unlocked_stages) && parsed.unlocked_stages.length > 0
          ? Array.from(new Set(parsed.unlocked_stages)).sort((a, b) => a - b)
          : [0, 5],
      learned_chars: parsed.learned_chars ?? [],
      lesson_progress: parsed.lesson_progress ?? {},
      kanji_progress: parsed.kanji_progress ?? {},
      stats: parsed.stats ?? {},
      kanji_mastered: parsed.kanji_mastered ?? [],
      vocab_mastered: parsed.vocab_mastered ?? [],
      grammar_mastered: parsed.grammar_mastered ?? [],
      grammar_progress: parsed.grammar_progress ?? {},
      sentences_mastered: parsed.sentences_mastered ?? [],
      dialogues_mastered: parsed.dialogues_mastered ?? [],
      context_mastered: parsed.context_mastered ?? [],
      passages_mastered: parsed.passages_mastered ?? [],
      conjugation_mastered: parsed.conjugation_mastered ?? [],
      counters_mastered: parsed.counters_mastered ?? [],
      jukugo_mastered: parsed.jukugo_mastered ?? [],
      playlist_custom_chapters: parsed.playlist_custom_chapters ?? {},
      mixed_selected_chars:
        Array.isArray(parsed.mixed_selected_chars) ? parsed.mixed_selected_chars : null,
      history: parsed.history ?? [],
      typing_missed_ids: Array.isArray(parsed.typing_missed_ids) ? parsed.typing_missed_ids : [],
      typing_best_wpm: typeof parsed.typing_best_wpm === 'number' ? parsed.typing_best_wpm : 0,
      typing_best_streak: typeof parsed.typing_best_streak === 'number' ? parsed.typing_best_streak : 0,
    };
    return updateSoftStreak(merged);
  } catch {
    return updateSoftStreak(defaults);
  }
}

export function saveProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function resetStoredProfile(): UserProfile {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return updateSoftStreak(createDefaultProfile());
}

export function isCharLearned(profile: UserProfile, ch: string): boolean {
  if (profile.learned_chars.includes(ch)) return true;
  const s = profile.stats[ch];
  if (!s || s.times.length < 2) return false;
  const recent = s.times.slice(-3);
  const avg = recent.reduce((acc, v) => acc + v, 0) / recent.length;
  return avg <= profile.mastery_threshold;
}

export function isCharStruggling(profile: UserProfile, ch: string): boolean {
  const s = profile.stats[ch];
  if (!s) return false;
  if ((s.errors ?? 0) > 0) return true;
  if (s.times.length === 0) return false;
  const recent = s.times.slice(-3);
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
  return avg > profile.mastery_threshold;
}

export function getAllPercentages(profile: UserProfile) {
  let hTot = 0;
  let hMas = 0;
  let kTot = 0;
  let kMas = 0;

  for (const st of STAGES) {
    for (const ch of Object.keys(st.chars)) {
      const mastered = isCharLearned(profile, ch);
      if (st.type === 'hiragana') {
        hTot += 1;
        if (mastered) hMas += 1;
      } else {
        kTot += 1;
        if (mastered) kMas += 1;
      }
    }
  }

  const totalKanji = N5_KANJI_STAGES.reduce((acc, s) => acc + s.items.length, 0);
  const kanjiMas = profile.kanji_mastered.length;
  const totalVocab = N5_VOCABULARY.length;
  const vocabMas = profile.vocab_mastered.length;

  const gramTot = N5_GRAMMAR_QUIZ.length;
  const gramMas = profile.grammar_mastered.length;
  const readTot = N5_SENTENCES.length + N5_DIALOGUES.length + N5_CONTEXT_PAIRS.length + N5_PASSAGES.length;
  const readMas =
    profile.sentences_mastered.length +
    profile.dialogues_mastered.length +
    profile.context_mastered.length +
    profile.passages_mastered.length;

  return {
    hiraPct: hTot ? Math.floor((hMas / hTot) * 100) : 0,
    kataPct: kTot ? Math.floor((kMas / kTot) * 100) : 0,
    kanjiPct: totalKanji ? Math.floor((kanjiMas / totalKanji) * 100) : 0,
    vocabPct: totalVocab ? Math.floor((vocabMas / totalVocab) * 100) : 0,
    gramPct: gramTot ? Math.floor((gramMas / gramTot) * 100) : 0,
    readPct: readTot ? Math.floor((readMas / readTot) * 100) : 0,
  };
}

export function formatShortDate(d = new Date()): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${months[d.getMonth()]}`;
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

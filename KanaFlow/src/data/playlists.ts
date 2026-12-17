import rainyStudyWarmImg from '../assets/images/lofi_rainy_study_warm_1797436004942.jpg';
import tokyoNightWarmImg from '../assets/images/lofi_tokyo_night_warm_1797436004435.jpg';
import japaneseBambooImg from '../assets/images/lofi_japanese_bamboo_1797436006379.jpg';
import tokyoFunkyImg from '../assets/images/lofi_80s_tokyo_funky_1797436007297.jpg';
import type { PlaylistChapter, PlaylistDefinition } from '../types';

const CHAPTER_PALETTE = [
  '#89b4fa',
  '#74c7ec',
  '#94e2d5',
  '#a6e3a1',
  '#f9e2af',
  '#fab387',
  '#f38ba8',
  '#cba6f7',
  '#b4befe',
];

function ch(index: number, h: number, m: number, s: number, title: string, color: string): PlaylistChapter {
  return {
    index,
    startSec: h * 3600 + m * 60 + s,
    title,
    color,
  };
}

export const PLAYLIST_ID_MIGRATION: Record<string, string> = {
  rainy_study: 'builtin_rain',
  tokyo_chill: 'builtin_tokyo',
  night_piano: 'builtin_bamboo',
  jazz_cafe: 'builtin_funky',
};

export function parseTimestampsToChapters(rawText: string): PlaylistChapter[] {
  const parsed: PlaylistChapter[] = [];
  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    const match = line.match(/^(?:(\d+):)?(\d{1,2}):(\d{2})\s*[-–|•:]?\s*(.+)$/);
    if (!match) continue;
    const h = Number(match[1] ?? 0);
    const m = Number(match[2]);
    const s = Number(match[3]);
    const title = match[4].trim();
    const idx = parsed.length;
    parsed.push({
      index: idx,
      startSec: h * 3600 + m * 60 + s,
      title,
      color: CHAPTER_PALETTE[idx % CHAPTER_PALETTE.length],
    });
  }
  return parsed;
}

export const BUILTIN_PLAYLISTS: PlaylistDefinition[] = [
  {
    id: 'builtin_rain',
    name: '🌧️ Rainy Study Lofi',
    subtitle: '22 Tracks · lofi_cache/rain/',
    expectedFolder: 'rain',
    expectedFile: 'lofi_music.mp3',
    accentColor: '#89b4fa',
    sceneImage: rainyStudyWarmImg,
    chapters: [
      ch(0, 0, 0, 0, '01. Wet Pavement Walk', '#89b4fa'),
      ch(1, 0, 2, 48, '02. Slow Rain on a Tin Roof', '#74c7ec'),
      ch(2, 0, 6, 10, '03. Drops on the Awning', '#89dceb'),
      ch(3, 0, 9, 17, '04. Lazy Overcast Lunch', '#94e2d5'),
      ch(4, 0, 11, 50, '05. Drizzle on the Roof Window', '#a6e3a1'),
      ch(5, 0, 14, 50, '06. Fleece and Focus', '#f9e2af'),
      ch(6, 0, 17, 53, '07. Chimney Smoke and Drizzle', '#fab387'),
      ch(7, 0, 21, 0, '08. Thick Socks, Thin Rain', '#f38ba8'),
      ch(8, 0, 24, 17, '09. Chai and Overcast', '#eba0ac'),
      ch(9, 0, 27, 19, '10. Cardigan Afternoon', '#cba6f7'),
      ch(10, 0, 30, 29, '11. Fogged Glass Study Hall', '#b4befe'),
      ch(11, 0, 33, 26, '12. Cloudy Bookshop Browse', '#89b4fa'),
      ch(12, 0, 35, 34, '13. Warm Bread, Cool Rain', '#f9e2af'),
      ch(13, 0, 38, 21, '14. Pencil Case Drizzle', '#94e2d5'),
      ch(14, 0, 40, 42, '15. Rain Lullaby Study', '#cba6f7'),
      ch(15, 0, 43, 14, '16. Cloud Quilt Afternoon', '#74c7ec'),
      ch(16, 0, 46, 24, '17. Bookmark Rain Break', '#f5c2e7'),
      ch(17, 0, 49, 6, '18. Pages and Puddles', '#a6e3a1'),
      ch(18, 0, 52, 5, '19. Library Corner Drizzle', '#89dceb'),
      ch(19, 0, 55, 17, '20. Umbrella Stand Hum', '#fab387'),
      ch(20, 0, 58, 32, '21. Rain Between Chapters', '#f38ba8'),
      ch(21, 1, 1, 23, '22. Cafe Window Raindrops', '#b4befe'),
    ],
  },
  {
    id: 'builtin_tokyo',
    name: '🌃 Tokyo Lo-Fi Night',
    subtitle: '23 Chapters · lofi_cache/tokyo_lofi/',
    expectedFolder: 'tokyo_lofi',
    expectedFile: 'tokyo_lofi.mp3',
    accentColor: '#f38ba8',
    sceneImage: tokyoNightWarmImg,
    chapters: [
      ch(0, 0, 0, 0, '01. Tokyo Dawn', '#f38ba8'),
      ch(1, 0, 2, 35, '02. Silent Veins', '#eba0ac'),
      ch(2, 0, 4, 47, '03. Tokyo Drift', '#fab387'),
      ch(3, 0, 7, 49, '04. Fading Lanterns', '#f9e2af'),
      ch(4, 0, 11, 23, '05. Tokyo Bloom', '#f5c2e7'),
      ch(5, 0, 13, 38, '06. Hollow Steps', '#cba6f7'),
      ch(6, 0, 17, 2, '07. Tokyo Mirage', '#b4befe'),
      ch(7, 0, 19, 43, '08. Vanished Glow', '#89b4fa'),
      ch(8, 0, 22, 12, '09. Tokyo Shadows', '#74c7ec'),
      ch(9, 0, 24, 56, '10. Broken Path', '#89dceb'),
      ch(10, 0, 28, 19, '11. Tokyo Spectrum', '#94e2d5'),
      ch(11, 0, 31, 0, '12. Crimson Haze', '#f38ba8'),
      ch(12, 0, 33, 18, '13. Tokyo Memory', '#cba6f7'),
      ch(13, 0, 35, 37, '14. Shattered Lines', '#89b4fa'),
      ch(14, 0, 38, 45, '15. Tokyo Solitude', '#b4befe'),
      ch(15, 0, 42, 3, '16. Blurred Horizon', '#74c7ec'),
      ch(16, 0, 45, 23, '17. Tokyo Lights', '#f9e2af'),
      ch(17, 0, 48, 8, '18. Withered Echo', '#fab387'),
      ch(18, 0, 51, 8, '19. Tokyo Waves', '#89dceb'),
      ch(19, 0, 53, 44, '20. Static Bloom', '#f5c2e7'),
      ch(20, 0, 57, 7, '21. Tokyo Reverie', '#cba6f7'),
      ch(21, 0, 59, 45, '22. Faint Signal', '#94e2d5'),
      ch(22, 1, 2, 0, '23. Tokyo Silence', '#89b4fa'),
    ],
  },
  {
    id: 'builtin_bamboo',
    name: '🎋 Japanese Bamboo',
    subtitle: '1 Continuous Mix · lofi_cache/japanese_bamboo/',
    expectedFolder: 'japanese_bamboo',
    expectedFile: 'japanese_bamboo.mp3',
    accentColor: '#a6e3a1',
    sceneImage: japaneseBambooImg,
    chapters: [],
  },
  {
    id: 'builtin_funky',
    name: '✨ 80s Tokyo Funky',
    subtitle: '23 Chapters · lofi_cache/tokyo_funky_lofi/',
    expectedFolder: 'tokyo_funky_lofi',
    expectedFile: 'tokyo_funky_lofi.mp3',
    accentColor: '#f9e2af',
    sceneImage: tokyoFunkyImg,
    chapters: [
      ch(0, 0, 0, 0, '01. Nebula Mirage', '#f9e2af'),
      ch(1, 0, 2, 36, '02. 銀河の旋律', '#fab387'),
      ch(2, 0, 5, 5, '03. 별들의 속삭임', '#f38ba8'),
      ch(3, 0, 8, 2, '04. Orbiting Through Time', '#cba6f7'),
      ch(4, 0, 10, 11, '05. 星屑の彼方', '#b4befe'),
      ch(5, 0, 13, 3, '06. 우주를 떠나는 순간', '#89b4fa'),
      ch(6, 0, 16, 20, '07. Celestial Drift', '#74c7ec'),
      ch(7, 0, 18, 37, '08. 星影の奇跡', '#89dceb'),
      ch(8, 0, 20, 19, '09. 별빛을 가르는 길', '#94e2d5'),
      ch(9, 0, 24, 17, '10. Eclipsing Stars', '#a6e3a1'),
      ch(10, 0, 27, 34, '11. 夢見る銀河', '#f9e2af'),
      ch(11, 0, 30, 10, '12. 빛의 끝에서', '#fab387'),
      ch(12, 0, 32, 11, '13. Waltz of the Comet', '#f38ba8'),
      ch(13, 0, 34, 18, '14. 星屑に浮かぶ夢', '#f5c2e7'),
      ch(14, 0, 36, 18, '15. 빛나는 하늘', '#cba6f7'),
      ch(15, 0, 39, 19, '16. Echoes from the Void', '#b4befe'),
      ch(16, 0, 40, 54, '17. 星座の誓い', '#89b4fa'),
      ch(17, 0, 42, 10, '18. 미지의 별', '#74c7ec'),
      ch(18, 0, 45, 41, '19. Lunar Serenade', '#94e2d5'),
      ch(19, 0, 47, 18, '20. 星の旋回', '#a6e3a1'),
      ch(20, 0, 48, 54, '21. 우주의 문을 열다', '#f9e2af'),
      ch(21, 0, 52, 10, '22. The Silent Nebula', '#cba6f7'),
      ch(22, 0, 55, 12, '23. /no stars', '#f38ba8'),
    ],
  },
];

export const CUSTOM_CACHE_PLAYLIST: PlaylistDefinition = {
  id: 'custom_root',
  name: '🎧 My lofi_cache',
  subtitle: 'Custom MP3s · lofi_cache/',
  expectedFolder: '',
  expectedFile: '',
  accentColor: '#89b4fa',
  sceneImage: rainyStudyWarmImg,
  chapters: [],
};

export const MY_MUSICS_PLAYLIST: PlaylistDefinition = {
  id: 'my_musics',
  name: '🎵 My Musics',
  subtitle: 'Uploaded Custom MP3s',
  expectedFolder: '',
  expectedFile: '',
  accentColor: '#f5c2e7',
  sceneImage: tokyoNightWarmImg,
  chapters: [],
};

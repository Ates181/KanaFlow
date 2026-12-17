import { KOTOWAZA_ARCHIVE, type KotowazaItem } from '../data/kotowaza';
import type { ThemeKey, ThemePalette } from '../types';

export const APP_VERSION = 'N5-v1.2.0';

export const THEMES: Record<ThemeKey, ThemePalette> = {
  light: {
    bg: '#f4f6f9',
    surface: '#ebeef3',
    card: '#ffffff',
    fg: '#1e1e2e',
    btn_bg: '#e8ecf2',
    btn_fg: '#1e1e2e',
    btn_active: '#d8dfe9',
    border: 'rgba(30, 30, 46, 0.09)',
    accent: '#1e66f5',
    green: '#2f9e44',
    red: '#d20f39',
    yellow: '#d97706',
    purple: '#7c3aed',
    subtext: '#5c6278',
  },
  washi: {
    bg: '#f6efe2',
    surface: '#ede3d0',
    card: '#fbf7ef',
    fg: '#2c221b',
    btn_bg: '#eee4d2',
    btn_fg: '#2c221b',
    btn_active: '#e4d5bc',
    border: 'rgba(68, 48, 30, 0.12)',
    accent: '#c05621',
    green: '#2f7a4d',
    red: '#c53030',
    yellow: '#b7791f',
    purple: '#7b4b94',
    subtext: '#6d5a49',
  },
  dark: {
    bg: '#181825',
    surface: '#1e1e2e',
    card: '#242436',
    fg: '#cdd6f4',
    btn_bg: '#313244',
    btn_fg: '#f5f7ff',
    btn_active: '#45475a',
    border: 'rgba(205, 214, 244, 0.10)',
    accent: '#89b4fa',
    green: '#a6e3a1',
    red: '#f38ba8',
    yellow: '#f9e2af',
    purple: '#cba6f7',
    subtext: '#a6adc8',
  },
  oled: {
    bg: '#000000',
    surface: '#060608',
    card: '#0c0c10',
    fg: '#f8fafc',
    btn_bg: '#16161d',
    btn_fg: '#ffffff',
    btn_active: '#262632',
    border: 'rgba(255, 255, 255, 0.12)',
    accent: '#3b82f6',
    green: '#22c55e',
    red: '#ef4444',
    yellow: '#eab308',
    purple: '#a855f7',
    subtext: '#9ca3af',
  },
};

export type { KotowazaItem };
export const KOTOWAZA_PROVERBS = KOTOWAZA_ARCHIVE;

export function getDailyKotowaza(d = new Date(), offset = 0): KotowazaItem {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  const len = KOTOWAZA_PROVERBS.length;
  const idx = (((dayOfYear + offset) % len) + len) % len;
  return KOTOWAZA_PROVERBS[idx];
}

export function getJapaneseTimeGreeting(d = new Date()): { jp: string; romaji: string; en: string } {
  const hour = d.getHours();
  if (hour >= 5 && hour < 12) {
    return { jp: 'おはようございます', romaji: 'Ohayou gozaimasu', en: 'Good morning' };
  }
  if (hour >= 12 && hour < 18) {
    return { jp: 'こんにちは', romaji: 'Konnichiwa', en: 'Good afternoon' };
  }
  return { jp: 'こんばんは', romaji: 'Konbanwa', en: 'Good evening' };
}

export const ROMAJI_KANA_MAP: Record<string, string> = {
  ichi: 'いち', hito: 'ひと', ni: 'に', futa: 'ふた', san: 'さん', mit: 'みつ',
  yon: 'よん', shi: 'し', go: 'ご', itsu: 'いつ', roku: 'ろく', mut: 'むつ',
  nana: 'なな', shichi: 'しち', hachi: 'はち', yat: 'やつ', kyuu: 'きゅう', kokono: 'ここの',
  juu: 'じゅう', too: 'とお', hyaku: 'ひゃく', sen: 'せん', man: 'まん', en: 'えん',
  nichi: 'にち', hi: 'ひ', getsu: 'げつ', tsuki: 'つき', nen: 'ねん', toshi: 'とし',
  ji: 'じ', toki: 'とき', fun: 'ふん', wa: 'わ', han: 'はん', ima: 'いま', kon: 'こん',
  nani: 'なに', nan: 'なん', ka: 'か', sui: 'すい', mizu: 'みず', moku: 'もく', ki: 'き',
  kin: 'きん', kane: 'かね', do: 'ど', tsuchi: 'つち', yama: 'やま', kawa: 'かわ', gawa: 'がわ',
  ta: 'た', da: 'だ', ten: 'てん', ame: 'あめ', hana: 'はな', sora: 'そら', kuu: 'くう',
  den: 'でん', kuruma: 'くるま', sha: 'しゃ', haru: 'はる', shun: 'しゅん', natsu: 'なつ',
  aki: 'あき', shuu: 'しゅう', fuyu: 'ふゆ', tou: 'とう', kaze: 'かぜ', fuu: 'ふう',
  umi: 'うみ', kai: 'かい', sakana: 'さかな', gyo: 'ぎょ', jin: 'じん', otoko: 'おとこ',
  dan: 'だん', onna: 'おんな', jo: 'じょ', ko: 'こ', chichi: 'ちち', fu: 'ふ',
  haha: 'はは', bo: 'ぼ', tomo: 'とも', yuu: 'ゆう', me: 'め', mimi: 'みみ',
  kuchi: 'くち', kou: 'こう', te: 'て', shu: 'しゅ', ashi: 'あし',
  soku: 'そく', ue: 'うえ', jou: 'じょう', shita: 'した', naka: 'なか', chuu: 'ちゅう',
  soto: 'そと', gai: 'がい', migi: 'みぎ', u: 'う', hidari: 'ひだり', sa: 'さ',
  mae: 'まえ', zen: 'ぜん', ato: 'あと', higashi: 'ひがし', nishi: 'にし', sei: 'せい',
  minami: 'みなみ', kita: 'きた', hoku: 'ほく', shiro: 'しろ', haku: 'はく',
  kuro: 'くろ', koku: 'こく', aka: 'あか', seki: 'せき', ao: 'あお', oo: 'おお',
  dai: 'だい', chii: 'ちい', shou: 'しょう', taka: 'たか', yasu: 'やす', an: 'あん',
  atara: 'あたら', shin: 'しん', furu: 'ふる', naga: 'なが', chou: 'ちょう',
  suku: 'すく', haya: 'はや', sou: 'そう', mei: 'めい', hiro: 'ひろ', mai: 'まい',
  aida: 'あいだ', kan: 'かん', i: 'い', ku: 'く', rai: 'らい', hai: 'はい',
  nyuu: 'にゅう', de: 'で', shutsu: 'しゅつ', ritsu: 'りつ', shoku: 'しょく',
  no: 'の', in: 'いん', mi: 'み', ken: 'けん', bun: 'ぶん', yo: 'よ', doku: 'どく',
  sho: 'しょ', bai: 'ばい', mana: 'まな', gaku: 'がく',
  saki: 'さき', kuni: 'くに', kata: 'かた', gen: 'げん',
};

export function romajiToFuri(romajiStr: string): string {
  return romajiStr
    .split('/')
    .map((p) => {
      const key = p.trim();
      return ROMAJI_KANA_MAP[key] ?? key;
    })
    .join(' ・ ');
}

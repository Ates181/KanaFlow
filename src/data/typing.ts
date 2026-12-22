import { N5_KANJI_STAGES, STAGES } from './index';
import {
  buildSentenceDisplayRomaji,
  kanaWordToAccepted,
  makeParticleSegment,
  makeSegment,
  normalizeRomajiInput,
} from '../utils/romajiMatch';
import {
  EXTRA_HIRAGANA_SENTENCES,
  EXTRA_KATAKANA_SENTENCES,
} from './typingSentencesKana';
import { EXTRA_MIXED_SENTENCES } from './typingSentencesMixed';
import type { TypingItem, TypingMode, TypingSegment } from '../types';

function seg(text: string, reading: string, extra: string[] = []): TypingSegment {
  return makeSegment(text, reading, extra);
}

function p(particle: 'は' | 'へ' | 'を'): TypingSegment {
  return makeParticleSegment(particle);
}

function punct(text: string): TypingSegment {
  return { text, reading: '', accepted: [], isPunctuation: true };
}

function sentenceItem(
  id: string,
  mode: TypingMode,
  segments: TypingSegment[],
  meaning: string,
  hint?: string,
  tag?: string
): TypingItem {
  return {
    id,
    mode,
    display: segments.map((s) => s.text).join(''),
    primaryRomaji: buildSentenceDisplayRomaji(segments),
    meaning,
    hint,
    tag,
    segments,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. HIRAGANA — ALL basic 46 + dakuten/handakuten + yōon + real small っ words
// ─────────────────────────────────────────────────────────────────────────────
const SMALL_TSU_HIRAGANA_WORDS: { word: string; meaning: string }[] = [
  { word: 'きっぷ', meaning: 'ticket' },
  { word: 'がっこう', meaning: 'school' },
  { word: 'ざっし', meaning: 'magazine' },
  { word: 'ちょっと', meaning: 'a little / wait a moment' },
  { word: 'いっしょ', meaning: 'together' },
  { word: 'きって', meaning: 'postage stamp' },
  { word: 'けっこん', meaning: 'marriage' },
  { word: 'みっか', meaning: '3 days / 3rd day' },
  { word: 'にっき', meaning: 'diary' },
  { word: 'まって', meaning: 'wait (te-form)' },
  { word: 'りっぱ', meaning: 'splendid / admirable' },
  { word: 'しっぽ', meaning: 'tail' },
];

export const TYPING_HIRAGANA_ITEMS: TypingItem[] = (() => {
  const items: TypingItem[] = [];
  const seen = new Set<string>();

  for (const st of STAGES) {
    if (st.type !== 'hiragana') continue;
    const tag =
      st.id <= 2 ? 'Basic' : st.id === 3 ? 'Dakuten / Handakuten' : 'Yōon Combo';
    for (const [ch, rom] of Object.entries(st.chars)) {
      if (ch === 'っ' || seen.has(ch)) continue;
      seen.add(ch);
      const accepted = Array.from(
        new Set([...kanaWordToAccepted(ch), normalizeRomajiInput(rom)])
      ).filter(Boolean);
      items.push({
        id: `hira:${ch}`,
        mode: 'hiragana',
        display: ch,
        primaryRomaji: rom,
        hint: tag,
        tag,
        segments: [{ text: ch, reading: ch, accepted }],
      });
    }
  }

  for (const entry of SMALL_TSU_HIRAGANA_WORDS) {
    const accepted = kanaWordToAccepted(entry.word);
    items.push({
      id: `hira:${entry.word}`,
      mode: 'hiragana',
      display: entry.word,
      primaryRomaji: accepted[0] ?? entry.word,
      meaning: entry.meaning,
      hint: 'Small っ doubles the next consonant (e.g. kippu)',
      tag: 'Small っ',
      segments: [{ text: entry.word, reading: entry.word, accepted }],
    });
  }

  return items;
})();

// ─────────────────────────────────────────────────────────────────────────────
// 2. KATAKANA — ALL basic 46 + dakuten/handakuten + yōon + real small ッ words
// ─────────────────────────────────────────────────────────────────────────────
const SMALL_TSU_KATAKANA_WORDS: { word: string; meaning: string }[] = [
  { word: 'カップ', meaning: 'cup' },
  { word: 'ベッド', meaning: 'bed' },
  { word: 'チケット', meaning: 'ticket' },
  { word: 'ポケット', meaning: 'pocket' },
  { word: 'キッチン', meaning: 'kitchen' },
  { word: 'ショッピング', meaning: 'shopping' },
  { word: 'スリッパ', meaning: 'slippers' },
  { word: 'ネット', meaning: 'internet / net' },
  { word: 'バッグ', meaning: 'bag' },
  { word: 'サッカー', meaning: 'soccer' },
  { word: 'コップ', meaning: 'drinking glass' },
  { word: 'クッキー', meaning: 'cookie' },
];

export const TYPING_KATAKANA_ITEMS: TypingItem[] = (() => {
  const items: TypingItem[] = [];
  const seen = new Set<string>();

  for (const st of STAGES) {
    if (st.type !== 'katakana') continue;
    const tag =
      st.id <= 7 ? 'Basic' : st.id === 8 ? 'Dakuten / Handakuten' : 'Yōon Combo';
    for (const [ch, rom] of Object.entries(st.chars)) {
      if (ch === 'ッ' || seen.has(ch)) continue;
      seen.add(ch);
      const accepted = Array.from(
        new Set([...kanaWordToAccepted(ch), normalizeRomajiInput(rom)])
      ).filter(Boolean);
      items.push({
        id: `kata:${ch}`,
        mode: 'katakana',
        display: ch,
        primaryRomaji: rom,
        hint: tag,
        tag,
        segments: [{ text: ch, reading: ch, accepted }],
      });
    }
  }

  for (const entry of SMALL_TSU_KATAKANA_WORDS) {
    const accepted = kanaWordToAccepted(entry.word);
    items.push({
      id: `kata:${entry.word}`,
      mode: 'katakana',
      display: entry.word,
      primaryRomaji: accepted[0] ?? entry.word,
      meaning: entry.meaning,
      hint: 'Small ッ doubles the next consonant (e.g. kappu)',
      tag: 'Small ッ',
      segments: [{ text: entry.word, reading: entry.word, accepted }],
    });
  }

  return items;
})();

// ─────────────────────────────────────────────────────────────────────────────
// 3. KANJI — All 110 JLPT N5 Kanji accepting any listed on'yomi / kun'yomi
// ─────────────────────────────────────────────────────────────────────────────
function expandKanjiReadingVariants(rawRomaji: string): string[] {
  const parts = rawRomaji
    .split('/')
    .map((x) => normalizeRomajiInput(x))
    .filter(Boolean);

  const expanded = new Set<string>();
  for (const part of parts) {
    expanded.add(part);
    // Common long-vowel alternatives for kun'yomi/on'yomi typing
    if (part.includes('uu')) expanded.add(part.replace(/uu/g, 'u'));
    if (part.includes('ou')) {
      expanded.add(part.replace(/ou/g, 'oo'));
      expanded.add(part.replace(/ou/g, 'o'));
    }
    if (part.includes('oo')) expanded.add(part.replace(/oo/g, 'ou'));
    if (part.includes('shi')) expanded.add(part.replace(/shi/g, 'si'));
    if (part.includes('chi')) expanded.add(part.replace(/chi/g, 'ti'));
    if (part.includes('tsu')) expanded.add(part.replace(/tsu/g, 'tu'));
    if (part.includes('fu')) expanded.add(part.replace(/fu/g, 'hu'));
    if (part.includes('ji')) expanded.add(part.replace(/ji/g, 'zi'));
    if (part.includes('ju')) expanded.add(part.replace(/ju/g, 'zyu'));
    if (part.includes('jo')) expanded.add(part.replace(/jo/g, 'zyo'));
    if (part.includes('ja')) expanded.add(part.replace(/ja/g, 'zya'));
    if (part.includes('sha')) expanded.add(part.replace(/sha/g, 'sya'));
    if (part.includes('shu')) expanded.add(part.replace(/shu/g, 'syu'));
    if (part.includes('sho')) expanded.add(part.replace(/sho/g, 'syo'));
    if (part.includes('cha')) expanded.add(part.replace(/cha/g, 'tya'));
    if (part.includes('chu')) expanded.add(part.replace(/chu/g, 'tyu'));
    if (part.includes('cho')) expanded.add(part.replace(/cho/g, 'tyo'));
    if (part === 'n') expanded.add('nn');
  }
  return Array.from(expanded);
}

export const TYPING_KANJI_ITEMS: TypingItem[] = (() => {
  const items: TypingItem[] = [];
  const seen = new Set<string>();

  for (const st of N5_KANJI_STAGES) {
    const shortStage = st.title.split(':')[0] ?? 'N5 Kanji';
    for (const k of st.items) {
      if (seen.has(k.kanji)) continue;
      seen.add(k.kanji);
      const accepted = expandKanjiReadingVariants(k.romaji);
      items.push({
        id: `kanji:${k.kanji}`,
        mode: 'kanji',
        display: k.kanji,
        primaryRomaji: k.romaji,
        meaning: k.meaning,
        hint: k.hint,
        tag: shortStage,
        segments: [
          {
            text: k.kanji,
            reading: k.romaji,
            accepted,
          },
        ],
      });
    }
  }
  return items;
})();

// ─────────────────────────────────────────────────────────────────────────────
// 4A. HIRAGANA-ONLY SENTENCES (dakuten, handakuten, yōon, particles & small っ)
// ─────────────────────────────────────────────────────────────────────────────
export const TYPING_SENTENCE_HIRAGANA: TypingItem[] = [
  sentenceItem(
    'sh:1',
    'sentence_hiragana',
    [seg('えきで', 'えきで'), seg('きっぷ', 'きっぷ'), p('を'), seg('かいます', 'かいます'), punct('。')],
    'I buy a ticket at the station.',
    'きっぷ uses small っ → double p (kippu).',
    'Small っ'
  ),
  sentenceItem(
    'sh:2',
    'sentence_hiragana',
    [seg('わたし', 'わたし'), p('は'), seg('がっこう', 'がっこう'), p('へ'), seg('いきます', 'いきます'), punct('。')],
    'I go to school.',
    'Particle は = wa, particle へ = e; がっこう = gakkou.',
    'Dakuten + っ'
  ),
  sentenceItem(
    'sh:3',
    'sentence_hiragana',
    [seg('ちょっと', 'ちょっと'), seg('まって', 'まって'), seg('ください', 'ください'), punct('。')],
    'Please wait a moment.',
    'Two small っ combos: ちょっと (chotto) and まって (matte).',
    'Small っ'
  ),
  sentenceItem(
    'sh:4',
    'sentence_hiragana',
    [seg('いっしょに', 'いっしょに'), seg('しゃしん', 'しゃしん'), p('を'), seg('とりましょう', 'とりましょう'), punct('。')],
    'Let us take a photo together.',
    'いっしょ (issho) combines small っ + yōon しょ.',
    'Yōon + っ'
  ),
  sentenceItem(
    'sh:5',
    'sentence_hiragana',
    [seg('ざっし', 'ざっし'), p('を'), seg('よんでいます', 'よんでいます'), punct('。')],
    'I am reading a magazine.',
    'ざっし (zasshi) has dakuten ざ + small っ + し.',
    'Dakuten + っ'
  ),
  sentenceItem(
    'sh:6',
    'sentence_hiragana',
    [seg('でんしゃで', 'でんしゃで'), seg('しゅっぱつ', 'しゅっぱつ'), seg('します', 'します'), punct('。')],
    'I depart by train.',
    'でんしゃ (densha) + しゅっぱつ (shuppatsu).',
    'Yōon + っ'
  ),
  sentenceItem(
    'sh:7',
    'sentence_hiragana',
    [seg('りょこう', 'りょこう'), p('は'), seg('とても', 'とても'), seg('たのしかった', 'たのしかった'), seg('です', 'です'), punct('。')],
    'The trip was very fun.',
    'りょこう (ryokou) + たのしかった (tanoshikatta).',
    'Yōon + っ'
  ),
  sentenceItem(
    'sh:8',
    'sentence_hiragana',
    [seg('にっき', 'にっき'), p('を'), seg('まいにち', 'まいにち'), seg('かきます', 'かきます'), punct('。')],
    'I write in my diary every day.',
    'にっき (nikki) doubles k because of small っ.',
    'Small っ'
  ),
  sentenceItem(
    'sh:9',
    'sentence_hiragana',
    [seg('ぎゅうにゅう', 'ぎゅうにゅう'), p('を'), seg('いっぱい', 'いっぱい'), seg('のみました', 'のみました'), punct('。')],
    'I drank a cup of milk.',
    'ぎゅうにゅう (gyuunyuu) + いっぱい (ippai).',
    'Yōon + Handakuten'
  ),
  sentenceItem(
    'sh:10',
    'sentence_hiragana',
    [seg('ゆうびんきょくで', 'ゆうびんきょくで'), seg('きって', 'きって'), p('を'), seg('かいました', 'かいました'), punct('。')],
    'I bought a stamp at the post office.',
    'きって (kitte) doubles t; きょく (kyoku).',
    'Yōon + っ'
  ),
  sentenceItem(
    'sh:11',
    'sentence_hiragana',
    [seg('ぴかぴかの', 'ぴかぴかの'), seg('くつ', 'くつ'), p('を'), seg('はいています', 'はいています'), punct('。')],
    'I am wearing shiny shoes.',
    'ぴかぴか uses handakuten ぴ (p).',
    'Handakuten'
  ),
  sentenceItem(
    'sh:12',
    'sentence_hiragana',
    [seg('びょういん', 'びょういん'), p('は'), seg('ちかてつの', 'ちかてつの'), seg('そばです', 'そばです'), punct('。')],
    'The hospital is near the subway.',
    'びょういん (byouin) has voiced yōon びょ.',
    'Voiced Yōon'
  ),
  sentenceItem(
    'sh:13',
    'sentence_hiragana',
    [seg('ちゃいろの', 'ちゃいろの'), seg('ぼうし', 'ぼうし'), seg('が', 'が'), seg('すきです', 'すきです'), punct('。')],
    'I like the brown hat.',
    'ちゃ (cha) + dakuten ぼう (bou).',
    'Yōon + Dakuten'
  ),
  sentenceItem(
    'sh:14',
    'sentence_hiragana',
    [seg('みっか', 'みっか'), seg('あとで', 'あとで'), seg('けっこんしき', 'けっこんしき'), seg('があります', 'があります'), punct('。')],
    'There is a wedding in three days.',
    'みっか (mikka) and けっこん (kekkon).',
    'Small っ'
  ),
  sentenceItem(
    'sh:15',
    'sentence_hiragana',
    [seg('ひゃくえんの', 'ひゃくえんの'), seg('えんぴつ', 'えんぴつ'), p('を'), seg('ください', 'ください'), punct('。')],
    'Please give me a 100-yen pencil.',
    'ひゃく (hyaku) + えんぴつ (enpitsu).',
    'Yōon + Handakuten'
  ),
  sentenceItem(
    'sh:16',
    'sentence_hiragana',
    [seg('じゃがいもと', 'じゃがいもと'), seg('ぎょざ', 'ぎょざ'), p('を'), seg('つくります', 'つくります'), punct('。')],
    'I will make potatoes and gyoza.',
    'じゃ (ja) + ぎょ (gyo) + dakuten.',
    'Voiced Yōon'
  ),
  sentenceItem(
    'sh:17',
    'sentence_hiragana',
    [seg('しずかな', 'しずかな'), seg('としょかんで', 'としょかんで'), seg('べんきょうします', 'べんきょうします'), punct('。')],
    'I study in a quiet library.',
    'としょかん (toshokan) + べんきょう (benkyou).',
    'Yōon + Dakuten'
  ),
  sentenceItem(
    'sh:18',
    'sentence_hiragana',
    [seg('あさって', 'あさって'), seg('ともだちと', 'ともだちと'), seg('あいます', 'あいます'), punct('。')],
    'I will meet my friend the day after tomorrow.',
    'あさって (asatte) doubles t.',
    'Small っ'
  ),
  ...EXTRA_HIRAGANA_SENTENCES,
];

// ─────────────────────────────────────────────────────────────────────────────
// 4B. KATAKANA-ONLY SENTENCES & PHRASES (dakuten, handakuten, yōon, ー, ッ)
// ─────────────────────────────────────────────────────────────────────────────
export const TYPING_SENTENCE_KATAKANA: TypingItem[] = [
  sentenceItem(
    'sk:1',
    'sentence_katakana',
    [seg('ホットコーヒー', 'ホットコーヒー'), seg('ト', 'と'), seg('ケーキ', 'ケーキ'), punct('。')],
    'Hot coffee and cake.',
    'ホット (hotto) uses small ッ; ー extends the vowel.',
    'Small ッ + ー'
  ),
  sentenceItem(
    'sk:2',
    'sentence_katakana',
    [seg('チケット', 'チケット'), seg('ポケット', 'ポケット'), punct('。')],
    'Ticket and pocket.',
    'Both words double t with small ッ.',
    'Small ッ'
  ),
  sentenceItem(
    'sk:3',
    'sentence_katakana',
    [seg('ベッド', 'ベッド'), seg('リラックス', 'リラックス'), punct('。')],
    'Bed and relax.',
    'ベッド (beddo) + リラックス (rirakkusu).',
    'Dakuten + ッ'
  ),
  sentenceItem(
    'sk:4',
    'sentence_katakana',
    [seg('キッチン', 'キッチン'), seg('サラダ', 'サラダ'), seg('チーズ', 'チーズ'), punct('。')],
    'Kitchen, salad, and cheese.',
    'キッチン accepts both kicchin and kitchin.',
    'Small ッ + Long ー'
  ),
  sentenceItem(
    'sk:5',
    'sentence_katakana',
    [seg('ショッピングセンター', 'ショッピングセンター'), seg('ジャケット', 'ジャケット'), punct('。')],
    'Jacket at the shopping center.',
    'ショ (sho) + ッピ (ppi) + ジャ (ja) + ッ (tt).',
    'Yōon + ッ'
  ),
  sentenceItem(
    'sk:6',
    'sentence_katakana',
    [seg('タクシー', 'タクシー'), seg('ホテル', 'ホテル'), seg('チェックイン', 'チェックイン'), punct('。')],
    'Taxi, hotel, and check-in.',
    'チェックイン (chekkuin) doubles k.',
    'Long ー + ッ'
  ),
  sentenceItem(
    'sk:7',
    'sentence_katakana',
    [seg('インターネット', 'インターネット'), seg('ニュース', 'ニュース'), punct('。')],
    'News on the internet.',
    'ニュース (nyuusu) combines katakana yōon + long vowel.',
    'Yōon + ー'
  ),
  sentenceItem(
    'sk:8',
    'sentence_katakana',
    [seg('スリッパ', 'スリッパ'), seg('パジャマ', 'パジャマ'), punct('。')],
    'Slippers and pajamas.',
    'スリッパ (surippa) doubles p; パジャマ (pajama).',
    'Handakuten + ッ'
  ),
  sentenceItem(
    'sk:9',
    'sentence_katakana',
    [seg('パソコン', 'パソコン'), seg('スマホ', 'スマホ'), seg('アプリ', 'アプリ'), punct('。')],
    'PC, smartphone, and app.',
    'Handakuten パ/プ + everyday tech loanwords.',
    'Handakuten'
  ),
  sentenceItem(
    'sk:10',
    'sentence_katakana',
    [seg('アイスクリーム', 'アイスクリーム'), seg('チョコレート', 'チョコレート'), punct('。')],
    'Ice cream and chocolate.',
    'チョ (cho) + long ー in クリーム & レート.',
    'Yōon + ー'
  ),
  sentenceItem(
    'sk:11',
    'sentence_katakana',
    [seg('サンドイッチ', 'サンドイッチ'), seg('オレンジジュース', 'オレンジジュース'), punct('。')],
    'Sandwich and orange juice.',
    'イッチ (icchi/itchi) + ジュース (juusu).',
    'Small ッ + Yōon'
  ),
  sentenceItem(
    'sk:12',
    'sentence_katakana',
    [seg('バッグ', 'バッグ'), seg('カップ', 'カップ'), seg('ノート', 'ノート'), punct('。')],
    'Bag, cup, and notebook.',
    'バッグ (baggu) doubles g; カップ (kappu) doubles p.',
    'Small ッ'
  ),
  sentenceItem(
    'sk:13',
    'sentence_katakana',
    [seg('バス', 'バス'), seg('サッカー', 'サッカー'), seg('スタジアム', 'スタジアム'), punct('。')],
    'Bus to the soccer stadium.',
    'サッカー (sakkaa) has small ッ + long ー.',
    'Small ッ + ー'
  ),
  sentenceItem(
    'sk:14',
    'sentence_katakana',
    [seg('パーティー', 'パーティー'), seg('ピアノ', 'ピアノ'), seg('ギター', 'ギター'), punct('。')],
    'Party, piano, and guitar.',
    'パーティー (paatii) uses ティ (ti).',
    'Modern Combo'
  ),
  sentenceItem(
    'sk:15',
    'sentence_katakana',
    [seg('エレベーター', 'エレベーター'), seg('デパート', 'デパート'), punct('。')],
    'Elevator in the department store.',
    'Watch long vowel marks ー on ベー, ター, パー.',
    'Long ー'
  ),
  sentenceItem(
    'sk:16',
    'sentence_katakana',
    [seg('シャツ', 'シャツ'), seg('スカート', 'スカート'), seg('ブーツ', 'ブーツ'), punct('。')],
    'Shirt, skirt, and boots.',
    'シャ (sha) + long vowels in スカート & ブーツ.',
    'Yōon + ー'
  ),
  ...EXTRA_KATAKANA_SENTENCES,
];

// ─────────────────────────────────────────────────────────────────────────────
// 4C. MIXED JLPT N5 SENTENCES (Hiragana + Katakana + Contextual Kanji readings)
// ─────────────────────────────────────────────────────────────────────────────
export const TYPING_SENTENCE_MIXED: TypingItem[] = [
  sentenceItem(
    'sm:1',
    'sentence_mixed',
    [seg('私', 'わたし'), p('は'), seg('日本', 'にほん', ['nippon']), seg('の', 'の'), seg('アニメ', 'アニメ'), seg('が', 'が'), seg('好', 'す'), seg('きです', 'きです'), punct('。')],
    'I like Japanese anime.',
    '日本 = nihon (or nippon); 好 = su in 好き (suki); particle は = wa.',
    'Contextual Kanji'
  ),
  sentenceItem(
    'sm:2',
    'sentence_mixed',
    [seg('今日', 'きょう'), p('は'), seg('雨', 'あめ'), seg('が', 'が'), seg('降', 'ふ'), seg('っています', 'っています'), punct('。')],
    'It is raining today.',
    '今日 is read irregularly as きょう (kyou), not こんにち.',
    'Irregular Reading'
  ),
  sentenceItem(
    'sm:3',
    'sentence_mixed',
    [seg('毎日', 'まいにち'), seg('七時', 'しちじ', ['nanaji']), seg('に', 'に'), seg('起', 'お'), seg('きます', 'きます'), punct('。')],
    'I wake up at 7 o’clock every day.',
    'Here 日 is read にち (nichi); 七時 = shichiji (or nanaji).',
    '日 → nichi'
  ),
  sentenceItem(
    'sm:4',
    'sentence_mixed',
    [seg('日曜日', 'にちようび'), seg('に', 'に'), seg('友達', 'ともだち'), seg('と', 'と'), seg('カフェ', 'カフェ'), p('へ'), seg('行', 'い'), seg('きます', 'きます'), punct('。')],
    'On Sunday I go to a cafe with my friend.',
    'Notice 日 shifts inside 日曜日: にち (nichi) at the start and び (bi) at the end!',
    '日 → nichi / bi'
  ),
  sentenceItem(
    'sm:5',
    'sentence_mixed',
    [seg('一人', 'ひとり'), seg('で', 'で'), seg('東京', 'とうきょう'), p('へ'), seg('行', 'い'), seg('きました', 'きました'), punct('。')],
    'I went to Tokyo alone.',
    '一人 is read ひとり (hitori), not いちにん; particle へ = e.',
    'Irregular 人'
  ),
  sentenceItem(
    'sm:6',
    'sentence_mixed',
    [seg('二人', 'ふたり'), seg('の', 'の'), seg('日本人', 'にほんじん'), seg('の', 'の'), seg('学生', 'がくせい'), seg('が', 'が'), seg('います', 'います'), punct('。')],
    'There are two Japanese students.',
    '人 changes reading: 二人 = ふたり (futari), 日本人 = にほんじん (nihonjin)!',
    '人 → tari / jin'
  ),
  sentenceItem(
    'sm:7',
    'sentence_mixed',
    [seg('一緒', 'いっしょ'), seg('に', 'に'), seg('コーヒー', 'コーヒー'), p('を'), seg('飲', 'の'), seg('みませんか', 'みませんか'), punct('。')],
    'Won’t you drink coffee together with me?',
    '一緒 (issho) has small っ + しょ; 飲 in 飲みません = no.',
    'Kanji + Katakana'
  ),
  sentenceItem(
    'sm:8',
    'sentence_mixed',
    [seg('朝', 'あさ'), seg('パン', 'パン'), seg('と', 'と'), seg('卵', 'たまご'), p('を'), seg('食', 'た'), seg('べました', 'べました'), punct('。')],
    'I ate bread and eggs in the morning.',
    '食 = ta in 食べました; particle を = o.',
    'Kanji + Katakana'
  ),
  sentenceItem(
    'sm:9',
    'sentence_mixed',
    [seg('明日', 'あした', ['asu', 'myounichi']), seg('電車', 'でんしゃ'), seg('で', 'で'), seg('学校', 'がっこう'), p('へ'), seg('行', 'い'), seg('きます', 'きます'), punct('。')],
    'Tomorrow I will go to school by train.',
    '明日 = あした (ashita); 学校 = がっこう (gakkou).',
    'Irregular + っ'
  ),
  sentenceItem(
    'sm:10',
    'sentence_mixed',
    [seg('駅', 'えき'), seg('で', 'で'), seg('チケット', 'チケット'), p('を'), seg('買', 'か'), seg('って', 'って'), seg('ください', 'ください'), punct('。')],
    'Please buy a ticket at the station.',
    '買 = ka; って doubles t (katte).',
    'Kanji + ッ/っ'
  ),
  sentenceItem(
    'sm:11',
    'sentence_mixed',
    [seg('この', 'この'), seg('本', 'ほん'), p('は'), seg('少', 'すこ'), seg('し', 'し'), seg('難', 'むずか'), seg('しい', 'しい'), seg('です', 'です'), punct('。')],
    'This book is a little difficult.',
    '少 = suko in 少し; 難 = muzuka in 難しい.',
    'Kun’yomi Shift'
  ),
  sentenceItem(
    'sm:12',
    'sentence_mixed',
    [seg('今', 'いま'), seg('何時', 'なんじ'), seg('ですか', 'ですか'), punct('？')],
    'What time is it now?',
    'Here 今 is いま (ima) alone — compared to きょう in 今日!',
    '今 → ima'
  ),
  sentenceItem(
    'sm:13',
    'sentence_mixed',
    [seg('日本語', 'にほんご'), seg('の', 'の'), seg('勉強', 'べんきょう'), p('は'), seg('面白', 'おもしろ'), seg('い', 'い'), seg('です', 'です'), punct('。')],
    'Studying Japanese is interesting.',
    '面白 = omoshiro; 勉強 = benkyou.',
    'Compound Kanji'
  ),
  sentenceItem(
    'sm:14',
    'sentence_mixed',
    [seg('昨日', 'きのう'), seg('スーパー', 'スーパー'), seg('で', 'で'), seg('リンゴ', 'リンゴ'), p('を'), seg('三つ', 'みっつ'), seg('買', 'か'), seg('いました', 'いました'), punct('。')],
    'Yesterday I bought three apples at the supermarket.',
    '昨日 = きのう (kinou); 三つ = みっつ (mittsu) with small っ.',
    'Counter + Irregular'
  ),
  sentenceItem(
    'sm:15',
    'sentence_mixed',
    [seg('部屋', 'へや'), seg('の', 'の'), seg('中', 'なか'), seg('に', 'に'), seg('テレビ', 'テレビ'), seg('と', 'と'), seg('ベッド', 'ベッド'), seg('が', 'が'), seg('あります', 'あります'), punct('。')],
    'There is a TV and a bed inside the room.',
    '部屋 = へや (heya); 中 = なか (naka) meaning inside.',
    'Kanji + Katakana'
  ),
  sentenceItem(
    'sm:16',
    'sentence_mixed',
    [seg('来週', 'らいしゅう'), seg('の', 'の'), seg('月曜日', 'げつようび'), seg('に', 'に'), seg('テスト', 'テスト'), seg('が', 'が'), seg('あります', 'あります'), punct('。')],
    'There is a test next Monday.',
    '来 shifts to らい (rai) in 来週; 月 shifts to げつ (getsu) in 月曜日.',
    'On’yomi Shift'
  ),
  sentenceItem(
    'sm:17',
    'sentence_mixed',
    [seg('先生', 'せんせい'), p('は'), seg('英語', 'えいご'), seg('も', 'も'), seg('話', 'はな'), seg('せます', 'せます'), punct('。')],
    'The teacher can also speak English.',
    '生 = sei in 先生; 話 = hana in 話せます.',
    'Contextual Kanji'
  ),
  sentenceItem(
    'sm:18',
    'sentence_mixed',
    [seg('一日', 'ついたち', ['ichinichi']), seg('に', 'に'), seg('国', 'くに'), p('へ'), seg('帰', 'かえ'), seg('ります', 'ります'), punct('。')],
    'I will return to my country on the 1st of the month.',
    '一日 as a calendar date = ついたち (tsuitachi); duration = いちにち (ichinichi). Both accepted!',
    'Date Reading'
  ),
  sentenceItem(
    'sm:19',
    'sentence_mixed',
    [seg('机', 'つくえ'), seg('の', 'の'), seg('上', 'うえ'), seg('に', 'に'), seg('小', 'ちい'), seg('さい', 'さい'), seg('猫', 'ねこ'), seg('が', 'が'), seg('います', 'います'), punct('。')],
    'There is a small cat on top of the desk.',
    '上 = ue (on top); 小 = chii (small) — vs しょう in 小学校.',
    'Kun’yomi'
  ),
  sentenceItem(
    'sm:20',
    'sentence_mixed',
    [seg('時間', 'じかん'), seg('が', 'が'), seg('ない', 'ない'), seg('ので', 'ので'), seg('タクシー', 'タクシー'), seg('に', 'に'), seg('乗', 'の'), seg('ります', 'ります'), punct('。')],
    'Because I have no time, I will take a taxi.',
    '時 = ji in 時間 (jikan); 乗 = no in 乗ります.',
    'Kanji + Katakana'
  ),
  sentenceItem(
    'sm:21',
    'sentence_mixed',
    [seg('今年', 'ことし'), seg('の', 'の'), seg('夏', 'なつ'), seg('に', 'に'), seg('海', 'うみ'), p('へ'), seg('行', 'い'), seg('きたい', 'きたい'), seg('です', 'です'), punct('。')],
    'I want to go to the sea this summer.',
    '今年 is read irregularly as ことし (kotoshi), not こんねん.',
    'Irregular Reading'
  ),
  sentenceItem(
    'sm:22',
    'sentence_mixed',
    [seg('電気', 'でんき'), p('を'), seg('消', 'け'), seg('して', 'して'), seg('ください', 'ください'), punct('。')],
    'Please turn off the light.',
    '気 = ki in 電気; 消 = ke in 消して.',
    'Contextual Kanji'
  ),
  ...EXTRA_MIXED_SENTENCES,
];

export function getTypingPool(mode: TypingMode): TypingItem[] {
  switch (mode) {
    case 'hiragana':
      return TYPING_HIRAGANA_ITEMS;
    case 'katakana':
      return TYPING_KATAKANA_ITEMS;
    case 'kanji':
      return TYPING_KANJI_ITEMS;
    case 'sentence_hiragana':
      return TYPING_SENTENCE_HIRAGANA;
    case 'sentence_katakana':
      return TYPING_SENTENCE_KATAKANA;
    case 'sentence_mixed':
      return TYPING_SENTENCE_MIXED;
  }
}

export function getTypingModeMeta(mode: TypingMode): {
  title: string;
  subtitle: string;
  isSentence: boolean;
} {
  switch (mode) {
    case 'hiragana':
      return {
        title: 'Hiragana Typing',
        subtitle: 'All 46 basic + dakuten, handakuten, yōon combos & small っ words',
        isSentence: false,
      };
    case 'katakana':
      return {
        title: 'Katakana Typing',
        subtitle: 'All 46 basic + dakuten, handakuten, yōon combos, long ー & small ッ words',
        isSentence: false,
      };
    case 'kanji':
      return {
        title: 'Kanji Reading Typing',
        subtitle: 'All 110 JLPT N5 Kanji (on’yomi & kun’yomi readings accepted)',
        isSentence: false,
      };
    case 'sentence_hiragana':
      return {
        title: 'Hiragana Sentences',
        subtitle: 'Full hiragana sentences with dakuten, yōon, particles & small っ',
        isSentence: true,
      };
    case 'sentence_katakana':
      return {
        title: 'Katakana Sentences',
        subtitle: 'Katakana loanword phrases with small ッ, yōon & long vowels ー',
        isSentence: true,
      };
    case 'sentence_mixed':
      return {
        title: 'Mixed JLPT N5 Sentences',
        subtitle: 'Natural Hiragana + Katakana + Kanji with contextual reading shifts',
        isSentence: true,
      };
  }
}

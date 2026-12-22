import type { TypingSegment } from '../types';

export type RomajiMatchStatus = 'empty' | 'prefix' | 'exact' | 'mismatch';

export interface RomajiMatchResult {
  status: RomajiMatchStatus;
  matchedSegments: number;
  maxMatchedChars: number;
}

const BASE_KANA_VARIANTS: Record<string, string[]> = {
  // Vowels
  あ: ['a'], い: ['i'], う: ['u'], え: ['e'], お: ['o'],
  ア: ['a'], イ: ['i'], ウ: ['u'], エ: ['e'], オ: ['o'],
  // K-row
  か: ['ka'], き: ['ki'], く: ['ku'], け: ['ke'], こ: ['ko'],
  カ: ['ka'], キ: ['ki'], ク: ['ku'], ケ: ['ke'], コ: ['ko'],
  // S-row
  さ: ['sa'], し: ['shi', 'si'], す: ['su'], せ: ['se'], そ: ['so'],
  サ: ['sa'], シ: ['shi', 'si'], ス: ['su'], セ: ['se'], ソ: ['so'],
  // T-row
  た: ['ta'], ち: ['chi', 'ti'], つ: ['tsu', 'tu'], て: ['te'], と: ['to'],
  タ: ['ta'], チ: ['chi', 'ti'], ツ: ['tsu', 'tu'], テ: ['te'], ト: ['to'],
  // N-row
  な: ['na'], に: ['ni'], ぬ: ['nu'], ね: ['ne'], の: ['no'],
  ナ: ['na'], ニ: ['ni'], ヌ: ['nu'], ネ: ['ne'], ノ: ['no'],
  // H-row
  は: ['ha'], ひ: ['hi'], ふ: ['fu', 'hu'], へ: ['he'], ほ: ['ho'],
  ハ: ['ha'], ヒ: ['hi'], フ: ['fu', 'hu'], ヘ: ['he'], ホ: ['ho'],
  // M-row
  ま: ['ma'], み: ['mi'], む: ['mu'], め: ['me'], も: ['mo'],
  マ: ['ma'], ミ: ['mi'], ム: ['mu'], メ: ['me'], モ: ['mo'],
  // Y-row
  や: ['ya'], ゆ: ['yu'], よ: ['yo'],
  ヤ: ['ya'], ユ: ['yu'], ヨ: ['yo'],
  // R-row
  ら: ['ra'], り: ['ri'], る: ['ru'], れ: ['re'], ろ: ['ro'],
  ラ: ['ra'], リ: ['ri'], ル: ['ru'], レ: ['re'], ロ: ['ro'],
  // W-row & N
  わ: ['wa'], を: ['wo', 'o'], ん: ['n', 'nn'],
  ワ: ['wa'], ヲ: ['wo', 'o'], ン: ['n', 'nn'],
  // Dakuten G-row
  が: ['ga'], ぎ: ['gi'], ぐ: ['gu'], げ: ['ge'], ご: ['go'],
  ガ: ['ga'], ギ: ['gi'], グ: ['gu'], ゲ: ['ge'], ゴ: ['go'],
  // Dakuten Z-row
  ざ: ['za'], じ: ['ji', 'zi'], ず: ['zu'], ぜ: ['ze'], ぞ: ['zo'],
  ザ: ['za'], ジ: ['ji', 'zi'], ズ: ['zu'], ゼ: ['ze'], ゾ: ['zo'],
  // Dakuten D-row
  だ: ['da'], ぢ: ['dji', 'ji', 'di'], づ: ['dzu', 'zu', 'du'], で: ['de'], ど: ['do'],
  ダ: ['da'], ヂ: ['dji', 'ji', 'di'], ヅ: ['dzu', 'zu', 'du'], デ: ['de'], ド: ['do'],
  // Dakuten B-row
  ば: ['ba'], び: ['bi'], ぶ: ['bu'], べ: ['be'], ぼ: ['bo'],
  バ: ['ba'], ビ: ['bi'], ブ: ['bu'], ベ: ['be'], ボ: ['bo'],
  // Handakuten P-row
  ぱ: ['pa'], ぴ: ['pi'], ぷ: ['pu'], ぺ: ['pe'], ぽ: ['po'],
  パ: ['pa'], ピ: ['pi'], プ: ['pu'], ペ: ['pe'], ポ: ['po'],
  // Small vowels (katakana loanwords)
  ぁ: ['a', 'xa', 'la'], ぃ: ['i', 'xi', 'li'], ぅ: ['u', 'xu', 'lu'], ぇ: ['e', 'xe', 'le'], ぉ: ['o', 'xo', 'lo'],
  ァ: ['a', 'xa', 'la'], ィ: ['i', 'xi', 'li'], ゥ: ['u', 'xu', 'lu'], ェ: ['e', 'xe', 'le'], ォ: ['o', 'xo', 'lo'],
  ヴ: ['vu'],
};

const DIGRAPH_VARIANTS: Record<string, string[]> = {
  // Hiragana Yōon
  きゃ: ['kya'], きゅ: ['kyu'], きょ: ['kyo'],
  しゃ: ['sha', 'sya'], しゅ: ['shu', 'syu'], しょ: ['sho', 'syo'],
  ちゃ: ['cha', 'tya', 'cya'], ちゅ: ['chu', 'tyu', 'cyu'], ちょ: ['cho', 'tyo', 'cyo'],
  にゃ: ['nya'], にゅ: ['nyu'], にょ: ['nyo'],
  ひゃ: ['hya'], ひゅ: ['hyu'], ひょ: ['hyo'],
  みゃ: ['mya'], みゅ: ['myu'], みょ: ['myo'],
  りゃ: ['rya'], りゅ: ['ryu'], りょ: ['ryo'],
  ぎゃ: ['gya'], ぎゅ: ['gyu'], ぎょ: ['gyo'],
  じゃ: ['ja', 'zya', 'jya'], じゅ: ['ju', 'zyu', 'jyu'], じょ: ['jo', 'zyo', 'jyo'],
  ぢゃ: ['ja', 'dya', 'jya'], ぢゅ: ['ju', 'dyu', 'jyu'], ぢょ: ['jo', 'dyo', 'jyo'],
  びゃ: ['bya'], びゅ: ['byu'], びょ: ['byo'],
  ぴゃ: ['pya'], ぴゅ: ['pyu'], ぴょ: ['pyo'],
  // Katakana Yōon & modern loanword digraphs
  キャ: ['kya'], キュ: ['kyu'], キョ: ['kyo'],
  シャ: ['sha', 'sya'], シュ: ['shu', 'syu'], ショ: ['sho', 'syo'],
  チャ: ['cha', 'tya', 'cya'], チュ: ['chu', 'tyu', 'cyu'], チョ: ['cho', 'tyo', 'cyo'],
  ニャ: ['nya'], ニュ: ['nyu'], ニョ: ['nyo'],
  ヒャ: ['hya'], ヒュ: ['hyu'], ヒョ: ['hyo'],
  ミャ: ['mya'], ミュ: ['myu'], ミョ: ['myo'],
  リャ: ['rya'], リュ: ['ryu'], リョ: ['ryo'],
  ギャ: ['gya'], ギュ: ['gyu'], ギョ: ['gyo'],
  ジャ: ['ja', 'zya', 'jya'], ジュ: ['ju', 'zyu', 'jyu'], ジョ: ['jo', 'zyo', 'jyo'],
  ヂャ: ['ja', 'dya', 'jya'], ヂュ: ['ju', 'dyu', 'jyu'], ヂョ: ['jo', 'dyo', 'jyo'],
  ビャ: ['bya'], ビュ: ['byu'], ビョ: ['byo'],
  ピャ: ['pya'], ピュ: ['pyu'], ピョ: ['pyo'],
  ファ: ['fa'], フィ: ['fi'], フェ: ['fe'], フォ: ['fo'],
  ティ: ['ti'], ディ: ['di'], トゥ: ['tu'], ドゥ: ['du'],
  ウィ: ['wi'], ウェ: ['we'], ウォ: ['wo'],
  シェ: ['she'], ジェ: ['je'], チェ: ['che'],
  ヴァ: ['va'], ヴィ: ['vi'], ヴェ: ['ve'], ヴォ: ['vo'],
  ふぁ: ['fa'], ふぃ: ['fi'], ふぇ: ['fe'], ふぉ: ['fo'],
};

const PUNCT_RE = /[\s。、？！?!.,・ー—\-「」『』()（）]/g;

export function normalizeRomajiInput(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\s。、？！?!.,・\-—'"`’“”]/g, '')
    .trim();
}

export function getLastVowel(str: string): string {
  for (let i = str.length - 1; i >= 0; i -= 1) {
    const ch = str[i];
    if (ch === 'a' || ch === 'i' || ch === 'u' || ch === 'e' || ch === 'o') {
      return ch;
    }
  }
  return '';
}

function unique(arr: string[]): string[] {
  return Array.from(new Set(arr.filter(Boolean)));
}

/**
 * Converts a pure Hiragana/Katakana word or phrase into a sequence of TypingSegments,
 * properly expanding dakuten, yōon, sokuon (small っ/ッ consonant doubling),
 * long vowels (ー / おう), and flexible Hepburn/Kunrei/IME spellings.
 */
export function kanaWordToAccepted(kana: string): string[] {
  const cleaned = kana.replace(PUNCT_RE, (m) => (m === 'ー' ? 'ー' : ''));
  let states: string[] = [''];

  let i = 0;
  while (i < cleaned.length) {
    const ch = cleaned[i];
    const next = cleaned[i + 1] ?? '';

    // Long vowel mark ー (doubles preceding vowel, or accepts single vowel)
    if (ch === 'ー') {
      const nextStates: string[] = [];
      for (const s of states) {
        const v = getLastVowel(s);
        if (v) {
          nextStates.push(s + v);
          if (v === 'o') nextStates.push(s + 'u');
          nextStates.push(s); // forgiving single-vowel typing like 'kohi'
        } else {
          nextStates.push(s);
        }
      }
      states = unique(nextStates).slice(0, 64);
      i += 1;
      continue;
    }

    // Small tsu (sokuon) っ / ッ -> doubles next consonant (or t before ch / xtu / ltu)
    if (ch === 'っ' || ch === 'ッ') {
      const afterPair = cleaned.slice(i + 1, i + 3);
      const afterOne = cleaned[i + 1] ?? '';
      const targetVariants = DIGRAPH_VARIANTS[afterPair] ?? BASE_KANA_VARIANTS[afterOne];
      const consumed = DIGRAPH_VARIANTS[afterPair] ? 3 : afterOne ? 2 : 1;

      if (targetVariants && targetVariants.length > 0) {
        const nextStates: string[] = [];
        for (const s of states) {
          for (const tv of targetVariants) {
            const first = tv[0];
            if (first && /[bcdfghjklmnpqrstvwxyz]/.test(first)) {
              nextStates.push(s + first + tv);
              if (tv.startsWith('ch')) {
                nextStates.push(s + 't' + tv); // kitchin & kicchin both valid
              }
            } else {
              nextStates.push(s + tv);
            }
            nextStates.push(s + 'xtu' + tv);
            nextStates.push(s + 'ltu' + tv);
          }
        }
        states = unique(nextStates).slice(0, 64);
        i += consumed;
        continue;
      }

      states = unique(states.flatMap((s) => [s + 'xtu', s + 'ltu', s + 'xtsu'])).slice(0, 64);
      i += 1;
      continue;
    }

    // Check 2-char digraph (yōon / katakana combo)
    const pair = ch + next;
    if (DIGRAPH_VARIANTS[pair]) {
      const variants = DIGRAPH_VARIANTS[pair];
      states = unique(states.flatMap((s) => variants.map((v) => s + v))).slice(0, 64);
      i += 2;
      continue;
    }

    // Check single kana
    if (BASE_KANA_VARIANTS[ch]) {
      const variants = BASE_KANA_VARIANTS[ch];
      const nextStates: string[] = [];
      for (const s of states) {
        for (const v of variants) {
          nextStates.push(s + v);
        }
        // Handle おう / オウ long 'o' (e.g. gakkou / gakkoo / gakko)
        if ((ch === 'う' || ch === 'ウ') && s.endsWith('o')) {
          nextStates.push(s + 'o');
        }
      }
      states = unique(nextStates).slice(0, 64);
      i += 1;
      continue;
    }

    // Fallback: keep ASCII letters directly
    if (/[a-zA-Z]/.test(ch)) {
      states = unique(states.map((s) => s + ch.toLowerCase())).slice(0, 64);
    }
    i += 1;
  }

  return unique(states);
}

/**
 * Helper to build a single TypingSegment from kana or custom accepted romaji list.
 */
export function makeSegment(
  text: string,
  reading: string,
  extraAccepted: string[] = []
): TypingSegment {
  const fromKana = kanaWordToAccepted(reading);
  const normalizedExtras = extraAccepted.map(normalizeRomajiInput).filter(Boolean);
  const accepted = unique([...fromKana, ...normalizedExtras]);
  return {
    text,
    reading,
    accepted: accepted.length > 0 ? accepted : [normalizeRomajiInput(reading)],
  };
}

/**
 * Helper for Japanese particle segments where grammar reading differs from base kana.
 */
export function makeParticleSegment(
  particle: 'は' | 'へ' | 'を',
  displayText?: string
): TypingSegment {
  if (particle === 'は') {
    return { text: displayText ?? 'は', reading: 'わ', accepted: ['wa', 'ha'] };
  }
  if (particle === 'へ') {
    return { text: displayText ?? 'へ', reading: 'え', accepted: ['e', 'he'] };
  }
  return { text: displayText ?? 'を', reading: 'お', accepted: ['o', 'wo'] };
}

/**
 * Non-backtracking frontier matcher across an ordered list of TypingSegments.
 * Handles spaces/punctuation automatically and returns exact/prefix/mismatch status
 * plus how many segments the user has completed so far for live visual highlighting.
 */
export function matchTypingSegments(
  rawInput: string,
  segments: TypingSegment[]
): RomajiMatchResult {
  const input = normalizeRomajiInput(rawInput);
  if (input.length === 0) {
    return { status: 'empty', matchedSegments: 0, maxMatchedChars: 0 };
  }

  const activeSegments = segments.filter((seg) => !seg.isPunctuation && seg.accepted.length > 0);
  if (activeSegments.length === 0) {
    return { status: 'exact', matchedSegments: segments.length, maxMatchedChars: input.length };
  }

  let bestCompleteSegIdx = 0;
  let maxMatchedChars = 0;

  // Map from segment index to normalized accepted variants
  const segVariants = activeSegments.map((s) =>
    unique(s.accepted.map(normalizeRomajiInput).filter(Boolean))
  );

  // BFS/DP: state = (segIdx, inputPos)
  // Better: expand from completed segment boundaries using segment-level transitions
  const reachableAtPos: Array<Set<number>> = Array.from(
    { length: input.length + 1 },
    () => new Set<number>()
  );
  reachableAtPos[0].add(0);

  let isPrefix = false;

  for (let pos = 0; pos <= input.length; pos += 1) {
    const segSet = reachableAtPos[pos];
    if (segSet.size === 0) continue;

    for (const segIdx of segSet) {
      if (segIdx > bestCompleteSegIdx) {
        bestCompleteSegIdx = segIdx;
      }
      if (pos > maxMatchedChars) {
        maxMatchedChars = pos;
      }
      if (segIdx >= segVariants.length) continue;

      const variants = segVariants[segIdx];
      for (const variant of variants) {
        const remaining = input.slice(pos);
        if (remaining.length === 0) {
          isPrefix = true;
          continue;
        }
        if (remaining.startsWith(variant)) {
          const nextPos = pos + variant.length;
          reachableAtPos[nextPos].add(segIdx + 1);
          if (segIdx + 1 > bestCompleteSegIdx) {
            bestCompleteSegIdx = segIdx + 1;
          }
          if (nextPos > maxMatchedChars) {
            maxMatchedChars = nextPos;
          }
        } else if (variant.startsWith(remaining)) {
          isPrefix = true;
          if (input.length > maxMatchedChars) {
            maxMatchedChars = input.length;
          }
        }
      }
    }
  }

  // Exact full match if we reached end of segments at end of input
  if (reachableAtPos[input.length].has(segVariants.length)) {
    return {
      status: 'exact',
      matchedSegments: activeSegments.length,
      maxMatchedChars: input.length,
    };
  }

  if (isPrefix) {
    return {
      status: 'prefix',
      matchedSegments: bestCompleteSegIdx,
      maxMatchedChars,
    };
  }

  return {
    status: 'mismatch',
    matchedSegments: bestCompleteSegIdx,
    maxMatchedChars,
  };
}

/**
 * Formats a clean display reading line for a sentence item's hint toggle.
 */
export function buildSentenceDisplayRomaji(segments: TypingSegment[]): string {
  return segments
    .filter((s) => !s.isPunctuation)
    .map((s) => s.accepted[0] ?? s.reading)
    .join(' ');
}

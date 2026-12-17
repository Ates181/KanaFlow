import kanaJson from './kana.json';
import kanjiJson from './kanji.json';
import grammarJson from './grammar.json';
import readingJson from './reading.json';
import vocabJson from './vocab.json';
import type {
  ContextPairItem,
  DialogueItem,
  GrammarQuizItem,
  GrammarStage,
  KanaStage,
  KanjiStage,
  PassageItem,
  SentenceItem,
  VocabItem,
} from '../types';

export const STAGES = kanaJson.stages as unknown as KanaStage[];
export const CONFUSING_GROUPS = kanaJson.confusingGroups as string[][];
export const MNEMONICS = kanaJson.mnemonics as Record<string, string>;

export const N5_KANJI_STAGES = kanjiJson as KanjiStage[];
export const N5_VOCABULARY = vocabJson as VocabItem[];

export const N5_GRAMMAR_STAGES = grammarJson.stages as GrammarStage[];
export const N5_GRAMMAR_QUIZ = grammarJson.quiz as GrammarQuizItem[];

export const N5_SENTENCES = readingJson.sentences as SentenceItem[];
export const N5_DIALOGUES = readingJson.dialogues as DialogueItem[];
export const N5_CONTEXT_PAIRS = readingJson.contextPairs as ContextPairItem[];
export const N5_PASSAGES = readingJson.passages as PassageItem[];

export {
  N5_CONJUGATION_QUESTIONS,
  N5_COUNTER_LESSONS,
  N5_COUNTER_QUIZ,
  N5_JUKUGO_ITEMS,
} from './n5Plus';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { N5_CONTEXT_PAIRS, N5_DIALOGUES, N5_PASSAGES, N5_SENTENCES } from '../data';
import { shuffleArray } from '../utils/profile';
import { FuriganaText } from './FuriganaText';
import { TransitionCard } from './TransitionCard';
import type { SoundKind } from '../utils/audio';
import type { ThemePalette, UserProfile } from '../types';

interface ReadingCardsViewProps {
  mode: 'sentences' | 'dialogues';
  profile: UserProfile;
  theme: ThemePalette;
  onToggleFurigana: () => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const ReadingCardsView: React.FC<ReadingCardsViewProps> = ({
  mode,
  profile,
  theme,
  onToggleFurigana,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const list = mode === 'sentences' ? N5_SENTENCES : N5_DIALOGUES;
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const finishCard = (gotIt: boolean) => {
    const key = mode === 'sentences' ? 'sentences_mastered' : 'dialogues_mastered';
    if (gotIt) {
      onPlaySound('correct');
      onUpdateProfile((prev) => {
        const cur = prev[key];
        if (cur.includes(idx)) return prev;
        return { ...prev, [key]: [...cur, idx] };
      });
    } else {
      onPlaySound('wrong');
    }

    if (idx + 1 < list.length) {
      setIdx(idx + 1);
      setRevealed(false);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <TransitionCard
        theme={theme}
        title="Session Complete! 🎉"
        subtitle="You reviewed all items in this reading set!"
        btnText="Back to Menu"
        onPrimary={onBack}
        accentKey="green"
      />
    );
  }

  const isSentence = mode === 'sentences';
  const sentenceItem = isSentence ? N5_SENTENCES[idx] : null;
  const dialogueItem = !isSentence ? N5_DIALOGUES[idx] : null;
  const titleText = isSentence
    ? 'Sentence Translation'
    : (dialogueItem?.title.split('(')[0].trim() ?? 'Dialogue');

  const romaji = sentenceItem ? sentenceItem.romaji : dialogueItem!.romaji;
  const en = sentenceItem ? sentenceItem.en : dialogueItem!.en;
  const extra = sentenceItem ? sentenceItem.note : dialogueItem!.question;

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
        <span className="text-base font-bold tabular-nums" style={{ color: theme.accent }}>
          {titleText} ({idx + 1} / {list.length})
        </span>
        <button
          type="button"
          onClick={onToggleFurigana}
          className="kf-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border cursor-pointer"
          style={{
            backgroundColor: profile.furigana ? theme.accent : theme.btn_bg,
            borderColor: theme.border,
            color: profile.furigana ? '#ffffff' : theme.fg,
          }}
        >
          Furigana: {profile.furigana ? 'ON' : 'OFF'}
        </button>
      </div>

      <div
        className="w-full max-w-3xl rounded-2xl border px-8 py-6 shadow-sm"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        {isSentence ? (
          <FuriganaText
            lines={[sentenceItem!.jp]}
            theme={theme}
            showFurigana={profile.furigana}
            fontSize="lg"
            align="center"
          />
        ) : (
          <FuriganaText
            lines={dialogueItem!.lines}
            theme={theme}
            showFurigana={profile.furigana}
            fontSize="sm"
            align="left"
          />
        )}

        {!revealed ? (
          <div className="text-center mt-5">
            <p className="text-sm italic mb-4" style={{ color: theme.subtext }}>
              Translate this in your mind first, then click below to check:
            </p>
            <button
              type="button"
              onClick={() => {
                onPlaySound('click');
                setRevealed(true);
              }}
              className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
              style={{ backgroundColor: theme.yellow, color: '#1e1e2e' }}
            >
              Show Answer &amp; Translation
            </button>
          </div>
        ) : (
          <>
            <div className="h-[1px] my-4" style={{ backgroundColor: theme.border }} />
            <div className="text-sm italic mb-1" style={{ color: theme.subtext }}>
              Romaji: {romaji}
            </div>
            <div className="text-base font-bold mb-2" style={{ color: theme.green }}>
              Meaning: {en}
            </div>
            {extra && (
              <div className="text-sm font-semibold" style={{ color: theme.yellow }}>
                {extra}
              </div>
            )}
          </>
        )}
      </div>

      {revealed && (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
          <button
            type="button"
            onClick={() => finishCard(false)}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.red, color: '#ffffff' }}
          >
            Need More Practice
          </button>
          <button
            type="button"
            onClick={() => finishCard(true)}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            I Translated It Correctly ✓
          </button>
        </div>
      )}
    </div>
  );
};

interface ContextQuizViewProps {
  theme: ThemePalette;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const ContextQuizView: React.FC<ContextQuizViewProps> = ({
  theme,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [finished, setFinished] = useState(false);

  const pair = N5_CONTEXT_PAIRS[idx];

  const finishPair = (gotIt: boolean) => {
    if (gotIt) {
      onPlaySound('correct');
      onUpdateProfile((prev) => {
        if (prev.context_mastered.includes(idx)) return prev;
        return { ...prev, context_mastered: [...prev.context_mastered, idx] };
      });
    } else {
      onPlaySound('wrong');
    }

    if (idx + 1 < N5_CONTEXT_PAIRS.length) {
      setIdx(idx + 1);
      setRevealed(false);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <TransitionCard
        theme={theme}
        title="Context Pairs Complete! 🎉"
        subtitle="You reviewed all JLPT N5 context reading traps!"
        btnText="Back to Menu"
        onPrimary={onBack}
        accentKey="green"
      />
    );
  }

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="text-lg font-bold tabular-nums mb-1 text-center" style={{ color: theme.yellow }}>
        Context Reading Quiz: &lsquo;{pair.target}&rsquo; ({idx + 1} / {N5_CONTEXT_PAIRS.length})
      </div>
      <p className="text-xs italic mb-4 text-center" style={{ color: theme.subtext }}>
        Read both sentences aloud in your head first, paying attention to how the reading changes!
      </p>

      <div
        className="w-full max-w-3xl rounded-2xl border px-8 py-6 shadow-sm"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <div className="text-xs font-bold mb-1" style={{ color: theme.accent }}>
          Sentence A:
        </div>
        <FuriganaText
          lines={[pair.sentence_a]}
          theme={theme}
          showFurigana={revealed}
          fontSize="md"
          align="left"
        />
        {revealed && (
          <div className="text-sm font-bold mt-1 mb-2" style={{ color: theme.green }}>
            Reading A: {pair.reading_a} | {pair.en_a}
          </div>
        )}

        <div className="h-[1px] my-3" style={{ backgroundColor: theme.border }} />

        <div className="text-xs font-bold mb-1" style={{ color: theme.purple }}>
          Sentence B:
        </div>
        <FuriganaText
          lines={[pair.sentence_b]}
          theme={theme}
          showFurigana={revealed}
          fontSize="md"
          align="left"
        />
        {revealed && (
          <>
            <div className="text-sm font-bold mt-1 mb-2" style={{ color: theme.green }}>
              Reading B: {pair.reading_b} | {pair.en_b}
            </div>
            <div className="text-sm font-semibold mt-2" style={{ color: theme.yellow }}>
              {pair.tip}
            </div>
          </>
        )}
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={() => {
            onPlaySound('click');
            setRevealed(true);
          }}
          className="kf-btn mt-5 text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
          style={{ backgroundColor: theme.yellow, color: '#1e1e2e' }}
        >
          Reveal Both Readings Together
        </button>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-3 mt-5">
          <button
            type="button"
            onClick={() => finishPair(false)}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.red, color: '#ffffff' }}
          >
            Practice Again Later
          </button>
          <button
            type="button"
            onClick={() => finishPair(true)}
            className="kf-btn text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.green, color: '#1e1e2e' }}
          >
            Got Both Readings Right ✓
          </button>
        </div>
      )}
    </div>
  );
};

interface PassageViewProps {
  profile: UserProfile;
  theme: ThemePalette;
  onToggleFurigana: () => void;
  onUpdateProfile: (updater: (prev: UserProfile) => UserProfile) => void;
  onPlaySound: (kind: SoundKind) => void;
  onBack: () => void;
}

export const PassageView: React.FC<PassageViewProps> = ({
  profile,
  theme,
  onToggleFurigana,
  onUpdateProfile,
  onPlaySound,
  onBack,
}) => {
  const [pIdx, setPIdx] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [showEn, setShowEn] = useState(false);
  const [answered, setAnswered] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const passage = N5_PASSAGES[pIdx];
  const qItem = passage.questions[qIdx];

  const options = useMemo(() => {
    return shuffleArray(qItem.options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pIdx, qIdx]);

  const handleAnswer = useCallback(
    (idx: number) => {
      if (answered || idx >= options.length) return;
      const choice = options[idx];
      setPicked(choice);
      setAnswered(true);
      if (choice === qItem.answer) {
        onPlaySound('correct');
      } else {
        onPlaySound('wrong');
      }
    },
    [answered, options, qItem.answer, onPlaySound]
  );

  const handleNext = useCallback(() => {
    if (!answered) return;
    onPlaySound('click');

    if (qIdx + 1 < passage.questions.length) {
      setQIdx(qIdx + 1);
      setAnswered(false);
      setPicked(null);
      return;
    }

    onUpdateProfile((prev) => {
      if (prev.passages_mastered.includes(pIdx)) return prev;
      return { ...prev, passages_mastered: [...prev.passages_mastered, pIdx] };
    });

    if (pIdx + 1 < N5_PASSAGES.length) {
      setPIdx(pIdx + 1);
      setQIdx(0);
      setShowEn(false);
      setAnswered(false);
      setPicked(null);
    } else {
      setFinished(true);
    }
  }, [answered, onPlaySound, qIdx, passage.questions.length, onUpdateProfile, pIdx]);

  useEffect(() => {
    if (finished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (!answered && ['1', '2', '3', '4'].includes(e.key)) {
        handleAnswer(Number(e.key) - 1);
      } else if (answered && e.key === 'Enter') {
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finished, answered, handleAnswer, handleNext]);

  if (finished) {
    return (
      <TransitionCard
        theme={theme}
        title="Dokkai Passages Complete! 🎉"
        subtitle={"You completed all JLPT N5 Reading Comprehension Passages!\nYour Read % badge has been updated."}
        btnText="Back to Menu"
        onPrimary={onBack}
        accentKey="green"
      />
    );
  }

  const isOk = picked === qItem.answer;
  const nextLabel =
    qIdx + 1 < passage.questions.length
      ? 'Next Question →'
      : pIdx + 1 < N5_PASSAGES.length
        ? 'Next Passage →'
        : 'Finish Passages 🎉';

  return (
    <div className="kf-view-enter flex-1 flex flex-col items-center justify-center p-6">
      <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
        <span className="text-sm font-bold tabular-nums" style={{ color: theme.green }}>
          {passage.title} ({pIdx + 1}/{N5_PASSAGES.length}) · Question {qIdx + 1}/{passage.questions.length}
        </span>

        <button
          type="button"
          onClick={onToggleFurigana}
          className="kf-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border cursor-pointer"
          style={{
            backgroundColor: profile.furigana ? theme.accent : theme.btn_bg,
            borderColor: theme.border,
            color: profile.furigana ? '#ffffff' : theme.fg,
          }}
        >
          Furigana: {profile.furigana ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          onClick={() => {
            onPlaySound('click');
            setShowEn((s) => !s);
          }}
          className="kf-btn text-xs font-semibold px-3.5 py-1.5 rounded-xl border cursor-pointer"
          style={{
            backgroundColor: showEn ? theme.yellow : theme.btn_bg,
            borderColor: theme.border,
            color: showEn ? '#1e1e2e' : theme.fg,
          }}
        >
          {showEn ? 'Hide Translation' : 'Show English Hint'}
        </button>
      </div>

      <div
        className="w-full max-w-3xl rounded-2xl border px-7 py-5 shadow-sm mb-4"
        style={{ backgroundColor: theme.card, borderColor: theme.border }}
      >
        <FuriganaText
          lines={passage.lines}
          theme={theme}
          showFurigana={profile.furigana}
          fontSize="sm"
          align="left"
        />
        {showEn && (
          <>
            <div className="h-[1px] my-3" style={{ backgroundColor: theme.border }} />
            <p className="text-xs italic leading-relaxed" style={{ color: theme.subtext }}>
              {passage.en}
            </p>
          </>
        )}
      </div>

      <div className="text-sm font-bold text-center mb-3 max-w-2xl" style={{ color: theme.fg }}>
        Q{qIdx + 1}: {qItem.q}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full max-w-2xl">
        {options.map((opt, idx) => {
          let bg = theme.btn_bg;
          let fg = theme.btn_fg;
          if (answered) {
            if (opt === qItem.answer) {
              bg = theme.green;
              fg = '#1e1e2e';
            } else if (opt === picked) {
              bg = theme.red;
              fg = '#ffffff';
            }
          }
          return (
            <button
              key={`${opt}-${idx}`}
              type="button"
              disabled={answered}
              onClick={() => handleAnswer(idx)}
              className="kf-btn text-sm font-bold py-3.5 px-4 rounded-xl border cursor-pointer disabled:cursor-default"
              style={{ backgroundColor: bg, borderColor: theme.border, color: fg }}
            >
              <span className="text-xs opacity-60 mr-2 tabular-nums">{idx + 1}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="mt-4 flex flex-col items-center gap-3 max-w-2xl w-full">
          <div
            className="w-full rounded-xl border px-4 py-3 text-xs font-semibold text-center"
            style={{
              backgroundColor: theme.card,
              borderColor: theme.border,
              color: isOk ? theme.green : theme.red,
            }}
          >
            {isOk ? 'Correct!' : `Answer: ${qItem.answer}`} — {qItem.explain}
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="kf-btn text-sm font-semibold px-6 py-2.5 rounded-xl cursor-pointer"
            style={{ backgroundColor: theme.accent, color: '#ffffff' }}
          >
            {nextLabel}
          </button>
        </div>
      )}
    </div>
  );
};

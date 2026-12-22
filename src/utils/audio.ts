export type SoundKind = 'click' | 'correct' | 'wrong';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

const SOUND_CONFIG: Record<SoundKind, { freq: number; durationSec: number; volume: number }> = {
  click: { freq: 520, durationSec: 0.045, volume: 0.14 },
  correct: { freq: 784, durationSec: 0.11, volume: 0.18 },
  wrong: { freq: 250, durationSec: 0.14, volume: 0.16 },
};

export function playSoftSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const cfg = SOUND_CONFIG[kind];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(cfg.freq, now);

    gain.gain.setValueAtTime(cfg.volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + cfg.durationSec);
  } catch {
    // Ignore browser autoplay restrictions before first interaction
  }
}

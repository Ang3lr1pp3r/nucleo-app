export type SoundStyle = 'digital' | 'campana' | 'suave';
export type ToneEvent = 'countdown' | 'start' | 'rest' | 'complete';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio unlock errors
  }
}

function scheduleBeep(
  ctx: AudioContext,
  startOffset: number,
  freq: number,
  duration: number,
  wave: OscillatorType,
  peakGain: number
) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function scheduleBellStrike(ctx: AudioContext, startOffset: number, baseFreq: number, peakGain: number) {
  const partials = [
    { mult: 1, gain: 1, dur: 0.55 },
    { mult: 2.02, gain: 0.45, dur: 0.35 },
    { mult: 3.01, gain: 0.22, dur: 0.22 }
  ];
  for (const p of partials) {
    scheduleBeep(ctx, startOffset, baseFreq * p.mult, p.dur, 'sine', peakGain * p.gain);
  }
}

export function playTimerTone(
  type: ToneEvent,
  muted: boolean,
  style: SoundStyle = 'digital'
) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    if (style === 'campana') {
      if (type === 'countdown') {
        scheduleBeep(ctx, 0, 740, 0.09, 'triangle', 0.22);
      } else if (type === 'start') {
        scheduleBellStrike(ctx, 0, 880, 0.28);
        scheduleBellStrike(ctx, 0.16, 1174.66, 0.25);
      } else if (type === 'rest') {
        scheduleBellStrike(ctx, 0, 659.25, 0.24);
      } else {
        scheduleBellStrike(ctx, 0, 783.99, 0.25);
        scheduleBellStrike(ctx, 0.16, 987.77, 0.25);
        scheduleBellStrike(ctx, 0.34, 1318.51, 0.3);
      }
      return;
    }

    if (style === 'suave') {
      if (type === 'countdown') {
        scheduleBeep(ctx, 0, 523.25, 0.09, 'sine', 0.18);
      } else if (type === 'start') {
        scheduleBeep(ctx, 0, 587.33, 0.14, 'sine', 0.24);
        scheduleBeep(ctx, 0.14, 880, 0.22, 'sine', 0.26);
      } else if (type === 'rest') {
        scheduleBeep(ctx, 0, 587.33, 0.14, 'sine', 0.22);
        scheduleBeep(ctx, 0.14, 440, 0.22, 'sine', 0.2);
      } else {
        scheduleBeep(ctx, 0, 523.25, 0.14, 'sine', 0.22);
        scheduleBeep(ctx, 0.14, 659.25, 0.14, 'sine', 0.22);
        scheduleBeep(ctx, 0.28, 783.99, 0.3, 'sine', 0.26);
      }
      return;
    }

    // Default: 'digital' (Pitido deportivo claro y audible en gimnasio)
    if (type === 'countdown') {
      scheduleBeep(ctx, 0, 987.77, 0.085, 'square', 0.14);
    } else if (type === 'start') {
      scheduleBeep(ctx, 0, 880, 0.12, 'triangle', 0.28);
      scheduleBeep(ctx, 0.13, 1318.51, 0.24, 'triangle', 0.32);
    } else if (type === 'rest') {
      scheduleBeep(ctx, 0, 783.99, 0.12, 'triangle', 0.26);
      scheduleBeep(ctx, 0.13, 523.25, 0.22, 'triangle', 0.24);
    } else {
      scheduleBeep(ctx, 0, 783.99, 0.12, 'triangle', 0.26);
      scheduleBeep(ctx, 0.13, 1046.5, 0.12, 'triangle', 0.28);
      scheduleBeep(ctx, 0.26, 1567.98, 0.34, 'triangle', 0.32);
    }
  } catch {
    // Ignore audio errors on restricted environments
  }
}

/** Vibración corta (si el dispositivo la admite). */
export function buzz(pattern: number | number[] = [220, 90, 220]) {
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(pattern);
  } catch {
    // Sin soporte de vibración
  }
}

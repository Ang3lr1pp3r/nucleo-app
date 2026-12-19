export type SoundStyle = 'digital' | 'campana' | 'suave' | 'alarma';
export type AlertVolume = 'normal' | 'alto' | 'maximo';
export type ToneEvent = 'countdown' | 'start' | 'rest' | 'complete';

let audioCtx: AudioContext | null = null;
let output: AudioNode | null = null;
let preGain: GainNode | null = null;
let alertVolume: AlertVolume = 'alto';

const VOLUME_GAIN: Record<AlertVolume, number> = { normal: 0.8, alto: 2.4, maximo: 5 };

/** Cambia el volumen de todos los avisos. */
export function setAlertVolume(v: AlertVolume) {
  alertVolume = v;
  if (preGain) preGain.gain.value = VOLUME_GAIN[v];
}

/**
 * Salida común: amplificación según el volumen elegido y un compresor que
 * evita que los tonos se distorsionen al subirlos.
 */
function getOutput(ctx: AudioContext): AudioNode {
  if (output) return output;
  preGain = ctx.createGain();
  preGain.gain.value = VOLUME_GAIN[alertVolume];
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -8;
  comp.knee.value = 2;
  comp.ratio.value = 20;
  comp.attack.value = 0.001;
  comp.release.value = 0.1;
  // Recupera el nivel que quita el compresor, dejando margen para no saturar.
  const makeup = ctx.createGain();
  makeup.gain.value = 1.25;
  preGain.connect(comp);
  comp.connect(makeup);
  makeup.connect(ctx.destination);
  output = preGain;
  return output;
}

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
  gain.connect(getOutput(ctx));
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

    if (style === 'alarma') {
      // Onda cuadrada aguda (2,5–3,2 kHz): la zona que mejor se oye por encima de la música.
      if (type === 'countdown') {
        scheduleBeep(ctx, 0, 2500, 0.07, 'square', 0.22);
      } else if (type === 'rest') {
        scheduleBeep(ctx, 0, 2200, 0.1, 'square', 0.24);
        scheduleBeep(ctx, 0.14, 1700, 0.14, 'square', 0.22);
      } else if (type === 'start') {
        [0, 0.12, 0.24].forEach((t) => scheduleBeep(ctx, t, 3150, 0.08, 'square', 0.26));
      } else {
        [0, 0.14, 0.28, 0.42].forEach((t, i) => scheduleBeep(ctx, t, i % 2 ? 2600 : 3150, 0.11, 'square', 0.26));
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

/**
 * Aviso de fin de descanso: el tono de inicio repetido según el volumen
 * (1 vez en normal, 2 en alto, 3 en máximo) para que no se pierda con música.
 */
export function playRestEndAlert(muted: boolean, style: SoundStyle = 'digital') {
  if (muted) return;
  const repeats = alertVolume === 'maximo' ? 3 : alertVolume === 'alto' ? 2 : 1;
  for (let i = 0; i < repeats; i += 1) {
    window.setTimeout(() => playTimerTone('start', false, style), i * 650);
  }
}

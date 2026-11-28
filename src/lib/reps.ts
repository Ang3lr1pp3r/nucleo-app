export type RepsKind = 'reps' | 'time' | 'distance';

export interface ParsedReps {
  kind: RepsKind;
  /** Repeticiones, segundos o metros según `kind`. */
  value: number | null;
  perSide: boolean;
  /** "12 totales" o "16 alternas": el número ya cuenta ambos lados. */
  total: boolean;
}

/**
 * Interpreta prescripciones como "12", "10 c/lado", "45s fuerte", "12 min",
 * "30m c/lado" o "20 pasos".
 */
export function parseReps(text: string): ParsedReps {
  const t = (text || '').trim().toLowerCase().replace(',', '.');
  const perSide = /c\/\s*(lado|pierna|brazo)/.test(t);
  const total = /(totales|alternas)/.test(t);

  const min = t.match(/^(\d+(?:\.\d+)?)\s*min/);
  if (min) return { kind: 'time', value: Math.round(parseFloat(min[1]) * 60), perSide, total };

  const sec = t.match(/^(\d+)\s*(s|seg|segundos?)\b/);
  if (sec) return { kind: 'time', value: parseInt(sec[1], 10), perSide, total };

  const dist = t.match(/^(\d+)\s*m\b/);
  if (dist) return { kind: 'distance', value: parseInt(dist[1], 10), perSide, total };

  const n = t.match(/(\d+)/);
  return { kind: 'reps', value: n ? parseInt(n[1], 10) : null, perSide, total };
}

/** Repeticiones efectivas para calcular volumen (0 si es tiempo o distancia). */
export function repsForVolume(text: string): number {
  const p = parseReps(text);
  if (p.kind !== 'reps' || !p.value) return 0;
  return p.perSide ? p.value * 2 : p.value;
}

/** Repeticiones para estimar el 1RM (por lado, nunca totales). */
export function repsForOneRm(text: string): number | null {
  const p = parseReps(text);
  if (p.kind !== 'reps' || !p.value) return null;
  if (p.total) return Math.max(1, Math.round(p.value / 2));
  return p.value;
}

export function unitLabel(text: string): string {
  const p = parseReps(text);
  if (p.kind === 'time') return 'seg';
  if (p.kind === 'distance') return 'm';
  return 'reps';
}

/** Cambia el número inicial de una prescripción conservando el resto ("10 c/lado" → "12 c/lado"). */
export function withRepsNumber(text: string, value: number): string {
  if (/^\d+/.test(text.trim())) return text.trim().replace(/^\d+/, String(value));
  return String(value);
}

export function formatSeconds(totalSec: number): string {
  const s = Math.max(0, Math.round(totalSec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function parseRepsCount(repsText: string): number | null {
  const trimmed = repsText.trim();
  if (!trimmed) return null;
  // Ignore time or distance prescriptions (e.g. "45s fuerte", "30m c/lado")
  if (/^\d+\s*(s|seg|m|min)\b/i.test(trimmed)) {
    return null;
  }
  const match = trimmed.match(/(\d+)/);
  if (!match) return null;
  const parsed = parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Estimates 1-Repetition Maximum (1RM) using the Epley formula.
 */
export function estimateOneRepMax(weightKg: number, reps: number): number {
  if (!Number.isFinite(weightKg) || !Number.isFinite(reps) || weightKg <= 0 || reps <= 0) {
    return 0;
  }
  if (reps === 1) return weightKg;
  return weightKg * (1 + reps / 30);
}

export function roundHalfKg(value: number): number {
  return Math.round(value * 2) / 2;
}

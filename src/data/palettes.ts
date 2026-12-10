export type AccentId = 'lima' | 'naranja' | 'rojo' | 'rosa' | 'violeta' | 'azul' | 'turquesa' | 'amarillo';

/**
 * Paletas de acento. Los valores de cada tema están en src/index.css
 * (selectores :root[data-accent='…']). Aquí solo el nombre y la muestra.
 */
export const ACCENT_PALETTES: { id: AccentId; label: string; swatch: string; ink: string }[] = [
  { id: 'lima', label: 'Lima', swatch: '#c6f35a', ink: '#172206' },
  { id: 'naranja', label: 'Naranja', swatch: '#ff8a3d', ink: '#2a1203' },
  { id: 'rojo', label: 'Coral', swatch: '#ff5d5d', ink: '#2b0606' },
  { id: 'rosa', label: 'Rosa', swatch: '#ff6fb5', ink: '#2a0618' },
  { id: 'violeta', label: 'Violeta', swatch: '#a78bfa', ink: '#160a33' },
  { id: 'azul', label: 'Azul', swatch: '#5aa9ff', ink: '#04182e' },
  { id: 'turquesa', label: 'Turquesa', swatch: '#2dd4bf', ink: '#032b26' },
  { id: 'amarillo', label: 'Amarillo', swatch: '#facc15', ink: '#2a2200' },
];

export const DEFAULT_ACCENT: AccentId = 'lima';

export function isAccentId(v: unknown): v is AccentId {
  return typeof v === 'string' && ACCENT_PALETTES.some((p) => p.id === v);
}

/** Minúsculas y sin tildes, para que "triceps" encuentre "Tríceps". */
export function normalize(t: string) {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Prepara una búsqueda: cada palabra debe aparecer en el texto, en cualquier orden,
 * así "prensa sentada" encuentra "Prensa de Piernas Sentada".
 */
export function makeMatcher(query: string): (text: string) => boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return () => true;
  return (text) => {
    const t = normalize(text);
    return words.every((w) => t.includes(w));
  };
}

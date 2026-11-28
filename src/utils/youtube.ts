export function getYoutubeTechniqueUrl(exerciseName: string): string {
  const query = `${exerciseName} tecnica correcta ejercicio`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

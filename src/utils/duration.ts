/**
 * Converts human-readable time strings to ISO 8601 duration fragments.
 * Examples:
 *   "30 minutes" -> "30M"
 *   "1 hour" -> "1H"
 *   "1 hour 30 minutes" -> "1H30M"
 *   "2 hours" -> "2H"
 *   "45 min" -> "45M"
 */
export function parseDuration(str: string): string {
  let result = '';
  const hourMatch = str.match(/(\d+)\s*h(our|r)?s?/i);
  const minMatch = str.match(/(\d+)\s*m(in(ute)?)?s?/i);

  if (hourMatch) result += `${hourMatch[1]}H`;
  if (minMatch) result += `${minMatch[1]}M`;

  return result || '0M';
}

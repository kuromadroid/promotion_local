/**
 * Splits a recommended-dish field into one dish per line. Admins list several
 * dishes in a single text input, separated by line breaks, "/" (or "／"),
 * full-width spaces, runs of two or more spaces, or back-to-back 『…』『…』
 * brackets. A single half-width space stays inside a dish name.
 */
export function splitRecommendedDishes(value: string): string[] {
  return value
    .split(/\r?\n|\s*[/／]\s*|\s*　\s*|[ ]{2,}|(?<=』)\s*(?=『)/)
    .map((dish) => dish.trim())
    .filter(Boolean);
}

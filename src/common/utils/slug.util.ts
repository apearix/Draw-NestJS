export function generateSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Expands 3-digit #RGB to 6-digit #RRGGBB uppercase hex; returns null if invalid.
 */
export function normalizeHexColor(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().toUpperCase();
  const sixMatch = /^#[0-9A-F]{6}$/.exec(trimmed);
  if (sixMatch) return trimmed;

  const threeMatch = /^#([0-9A-F])([0-9A-F])([0-9A-F])$/.exec(trimmed);
  if (threeMatch) {
    return `#${threeMatch[1]}${threeMatch[1]}${threeMatch[2]}${threeMatch[2]}${threeMatch[3]}${threeMatch[3]}`;
  }

  return null;
}

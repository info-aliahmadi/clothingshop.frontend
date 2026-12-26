export type ParsedAgeRange = {
  minMonths: number;
  /** null = open-ended (e.g. 12y+) */
  maxMonths: number | null;
};

const RANGE_RE = /^(\d+)\s*-\s*(\d+)\s*([my])$/i;
const OPEN_RE = /^(\d+)\s*([my])\s*\+$/i;

function toMonths(value: number, unit: string): number {
  return unit.toLowerCase() === 'y' ? value * 12 : value;
}

/** Parse AgeRange attribute keys like `0-12m`, `3-5y`, `12y+`. Returns null if unparseable. */
export function parseAgeRangeKey(key: string): ParsedAgeRange | null {
  const trimmed = key?.trim();
  if (!trimmed) return null;

  const open = OPEN_RE.exec(trimmed);
  if (open) {
    return {
      minMonths: toMonths(Number(open[1]), open[2]),
      maxMonths: null,
    };
  }

  const range = RANGE_RE.exec(trimmed);
  if (range) {
    const unit = range[3];
    const minMonths = toMonths(Number(range[1]), unit);
    const maxMonths = toMonths(Number(range[2]), unit);
    if (maxMonths < minMonths) return null;
    return {minMonths, maxMonths};
  }

  return null;
}

export function ageToMonths(years: number, months = 0): number {
  const y = Math.max(0, Math.floor(years) || 0);
  const m = Math.max(0, Math.min(11, Math.floor(months) || 0));
  return y * 12 + m;
}

export function monthsToAge(totalMonths: number): {years: number; months: number} {
  const safe = Math.max(0, Math.floor(totalMonths) || 0);
  return {
    years: Math.floor(safe / 12),
    months: safe % 12,
  };
}

/** Midpoint (or min for open-ended) used to fill years/months when picking an AgeRange chip. */
export function representativeAgeFromKey(key: string): {
  years: number;
  months: number;
} | null {
  const parsed = parseAgeRangeKey(key);
  if (!parsed) return null;
  const mid =
    parsed.maxMonths === null
      ? parsed.minMonths
      : Math.floor((parsed.minMonths + parsed.maxMonths) / 2);
  return monthsToAge(mid);
}

export function rangeIncludesAge(
  range: ParsedAgeRange,
  childMonths: number,
): boolean {
  if (childMonths < range.minMonths) return false;
  if (range.maxMonths === null) return true;
  return childMonths <= range.maxMonths;
}

export type AgeRangeKeySource = {key: string};

/** Return attribute keys whose parsed age range includes the child age in months. */
export function matchingAgeRangeKeys(
  attrs: AgeRangeKeySource[],
  childMonths: number,
): string[] {
  const keys: string[] = [];
  for (const attr of attrs) {
    const parsed = parseAgeRangeKey(attr.key);
    if (!parsed) continue;
    if (rangeIncludesAge(parsed, childMonths)) {
      keys.push(attr.key);
    }
  }
  return keys;
}

export const YOUNG_CHILD_MONTHS_THRESHOLD = 36;

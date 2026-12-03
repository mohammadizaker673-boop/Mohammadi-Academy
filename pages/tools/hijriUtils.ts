/**
 * Hijri calendar helpers, built on the browser's Intl islamic-umalqura
 * calendar (same approach as the Hijri Date Converter tool). No API, no
 * keys, works fully offline.
 *
 * NOTE: Umm al-Qura dates are calculated estimates — the actual start of
 * a Hijri month (and of Ramadan) is decided by moon sighting and may
 * differ by a day. Pages using these helpers must say so.
 */

export const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhul-Qa'dah",
  'Dhul-Hijjah',
];

export interface HijriParts {
  year: number;
  month: number; // 1–12
  day: number;
  monthName: string;
}

const HIJRI_FMT = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

function partsOf(d: Date): { y: number; m: number; d: number } {
  const p = HIJRI_FMT.formatToParts(d);
  const get = (t: string) => Number(p.find((x) => x.type === t)?.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

/** Hijri year/month/day for a Gregorian date (Umm al-Qura estimate). */
export function hijriParts(date: Date): HijriParts {
  const { y, m, d } = partsOf(date);
  return { year: y, month: m, day: d, monthName: HIJRI_MONTHS[m - 1] ?? '' };
}

const DAY = 86400000;

/** Compare two Hijri dates: negative if a < b. */
function compareHijri(a: { y: number; m: number; d: number }, b: { y: number; m: number; d: number }) {
  return a.y !== b.y ? a.y - b.y : a.m !== b.m ? a.m - b.m : a.d - b.d;
}

/**
 * Gregorian date of the 1st day of a given Hijri month/year
 * (Umm al-Qura estimate), by binary search.
 */
export function gregorianFromHijri(hy: number, hm: number, hd: number): Date {
  // Umm al-Qura spans roughly 1318 AH (1900) to 1500 AH (2077).
  const approxYear = Math.floor((hy - 1318) * 0.970 + 1900);
  let lo = new Date(Date.UTC(approxYear - 2, 0, 1)).getTime();
  let hi = new Date(Date.UTC(approxYear + 2, 11, 31)).getTime();
  const target = { y: hy, m: hm, d: hd };
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2 / DAY) * DAY;
    const cur = partsOf(new Date(mid));
    const cmp = compareHijri(cur, target);
    if (cmp === 0) return new Date(mid);
    if (cmp < 0) lo = mid + DAY;
    else hi = mid - DAY;
  }
  return new Date(lo);
}

/** Format a Hijri date for display, e.g. "1 Ramadan 1447". */
export function formatHijri(h: HijriParts): string {
  return `${h.day} ${h.monthName} ${h.year}`;
}

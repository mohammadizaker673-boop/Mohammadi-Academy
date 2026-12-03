import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, CalendarDays } from 'lucide-react';
import ToolLayout from './ToolLayout';

/**
 * /tools/hijri-converter — Gregorian ↔ Hijri conversion using only the
 * browser's built-in Intl.DateTimeFormat with the islamic-umalqura
 * calendar. No API, no data leaves the device.
 *
 * Gregorian -> Hijri is a direct Intl format. Hijri -> Gregorian is a
 * binary search over Gregorian dates: the Umm al-Qura Hijri date grows
 * monotonically with the Gregorian date, so we can find the exact
 * Gregorian day whose formatted Hijri date matches the input.
 */

const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Ula',
  'Jumada al-Akhirah',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhul-Qa'dah",
  'Dhul-Hijjah',
];

const GREG_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
});

function hijriParts(date: Date): { y: number; m: number; d: number } {
  const parts = hijriFmt.formatToParts(date);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { y: get('year'), m: get('month'), d: get('day') };
}

function compareHijri(a: { y: number; m: number; d: number }, b: { y: number; m: number; d: number }): number {
  if (a.y !== b.y) return a.y - b.y;
  if (a.m !== b.m) return a.m - b.m;
  return a.d - b.d;
}

/** Gregorian date (UTC noon) for a Hijri y/m/d, or null if out of range. */
function gregorianFromHijri(y: number, m: number, d: number): Date | null {
  const target = { y, m, d };
  // Search 1900-01-01 .. 2100-12-31 in whole days.
  let lo = Date.UTC(1900, 0, 1);
  let hi = Date.UTC(2100, 11, 31);
  const DAY = 86400000;
  if (compareHijri(hijriParts(new Date(lo + DAY / 2)), target) > 0) return null;
  if (compareHijri(hijriParts(new Date(hi + DAY / 2)), target) < 0) return null;
  while (hi - lo > DAY) {
    const mid = lo + Math.floor((hi - lo) / 2 / DAY) * DAY;
    const cmp = compareHijri(hijriParts(new Date(mid + DAY / 2)), target);
    if (cmp < 0) lo = mid + DAY;
    else hi = mid;
  }
  // After the loop the target day is lo or hi — check both.
  if (compareHijri(hijriParts(new Date(lo + DAY / 2)), target) === 0) return new Date(lo);
  if (compareHijri(hijriParts(new Date(hi + DAY / 2)), target) === 0) return new Date(hi);
  return null;
}

function formatGregorian(d: Date): string {
  return `${GREG_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function formatHijri(p: { y: number; m: number; d: number }): string {
  return `${p.d} ${HIJRI_MONTHS[p.m - 1]} ${p.y} AH`;
}

const today = new Date();
const todayHijri = hijriParts(new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate(), 12)));

const HijriConverterPage: React.FC = () => {
  const [gDate, setGDate] = useState(() => today.toISOString().slice(0, 10));
  const [hDay, setHDay] = useState('23');
  const [hMonth, setHMonth] = useState('6');
  const [hYear, setHYear] = useState('1448');
  const [hError, setHError] = useState<string | null>(null);

  const gregToHijri = useMemo(() => {
    if (!gDate) return null;
    const [y, m, d] = gDate.split('-').map(Number);
    if (!y || !m || !d) return null;
    return hijriParts(new Date(Date.UTC(y, m - 1, d, 12)));
  }, [gDate]);

  const hijriToGreg = useMemo(() => {
    const d = Number(hDay);
    const m = Number(hMonth);
    const y = Number(hYear);
    if (!d || !m || !y || d < 1 || d > 30 || m < 1 || m > 12 || y < 1300 || y > 1600) {
      setHError('Please enter a valid Hijri date (day 1–30, year 1300–1600 AH).');
      return null;
    }
    const found = gregorianFromHijri(y, m, d);
    if (!found) {
      setHError('That Hijri date could not be matched — it may be outside the supported range (1900–2100).');
      return null;
    }
    setHError(null);
    return found;
  }, [hDay, hMonth, hYear]);

  return (
    <ToolLayout
      title="Hijri Date Converter"
      description="Convert any date between the Gregorian calendar and the Hijri (Islamic) calendar, and see today's date in both. Free, no sign-up."
      path="/tools/hijri-converter"
      eyebrow="Free Tool — Hijri Date Converter"
      intro="Convert between the Gregorian and Hijri calendars in both directions. Everything is calculated in your browser using the Umm al-Qura calendar — no data leaves your device."
      currentSlug="hijri-converter"
    >
      {/* Today */}
      <div className="mx-auto max-w-3xl rounded-3xl bg-obsidian px-6 py-8 text-center text-white shadow-sm sm:px-10">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.28em] text-accent-300">
          Today
        </span>
        <p className="font-display mt-3 text-3xl font-bold md:text-4xl">
          {formatHijri(todayHijri)}
        </p>
        <p className="mt-2 text-sm text-white/70">
          {today.toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-4xl gap-6 md:grid-cols-2">
        {/* Gregorian -> Hijri */}
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-7 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <CalendarDays size={19} className="text-primary-600" />
            Gregorian → Hijri
          </h2>
          <label className="mt-5 block">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
              Gregorian date
            </span>
            <input
              type="date"
              value={gDate}
              onChange={(e) => setGDate(e.target.value)}
              className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
            />
          </label>
          {gregToHijri && (
            <div className="mt-5 rounded-2xl bg-primary-50 p-5 text-center">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-primary-600">
                Hijri date
              </p>
              <p className="font-display mt-2 text-2xl font-bold text-[#071A16]">
                {formatHijri(gregToHijri)}
              </p>
            </div>
          )}
        </div>

        {/* Hijri -> Gregorian */}
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-7 shadow-sm">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <ArrowLeftRight size={19} className="text-primary-600" />
            Hijri → Gregorian
          </h2>
          <div className="mt-5 grid grid-cols-3 gap-3">
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
                Day
              </span>
              <input
                type="number"
                min={1}
                max={30}
                value={hDay}
                onChange={(e) => setHDay(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
                Month
              </span>
              <select
                value={hMonth}
                onChange={(e) => setHMonth(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
              >
                {HIJRI_MONTHS.map((name, i) => (
                  <option key={name} value={i + 1}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
                Year (AH)
              </span>
              <input
                type="number"
                min={1300}
                max={1600}
                value={hYear}
                onChange={(e) => setHYear(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
              />
            </label>
          </div>
          {hError ? (
            <p className="mt-5 text-sm font-semibold text-red-700">{hError}</p>
          ) : (
            hijriToGreg && (
              <div className="mt-5 rounded-2xl bg-primary-50 p-5 text-center">
                <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-primary-600">
                  Gregorian date
                </p>
                <p className="font-display mt-2 text-2xl font-bold text-[#071A16]">
                  {formatGregorian(hijriToGreg)}
                </p>
              </div>
            )
          )}
        </div>
      </div>

      <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-[#071A16]/50">
        Dates use the Umm al-Qura calendar (the official calendar of Saudi
        Arabia). The start of a Hijri month depends on the sighting of the
        moon, so your local moon-sighting announcement may differ by a day.
      </p>
    </ToolLayout>
  );
};

export default HijriConverterPage;

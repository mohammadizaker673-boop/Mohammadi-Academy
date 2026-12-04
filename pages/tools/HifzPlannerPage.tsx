import { useEffect, useMemo, useState } from 'react';
import { BookMarked, CalendarCheck, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import ToolLayout from './ToolLayout';
import { JUZ_STARTS_LOCAL, SURAHS, TOTAL_AYAHS } from '../../data/surahMeta';

const STORAGE_KEY = 'ma-hifz-planner-v1';
const TRACKER_KEY = 'ma-hifz-tracker-v1';

/** Average ayahs per page in the standard 604-page Madani mushaf (6,236 / 604). */
const AYAHS_PER_PAGE = TOTAL_AYAHS / 604;

type Scope = 'whole' | 'surahs' | 'juz';
type Mode = 'byDate' | 'byPace';

interface SavedPlan {
  mode: Mode;
  scope: Scope;
  fromSurah: number;
  toSurah: number;
  fromJuz: number;
  toJuz: number;
  targetDate: string;
  ayahsPerDay: number;
  weekdays: number[];
  skipMemorized: boolean;
}

const DEFAULTS: SavedPlan = {
  mode: 'byDate',
  scope: 'whole',
  fromSurah: 1,
  toSurah: 114,
  fromJuz: 1,
  toJuz: 30,
  targetDate: '',
  ayahsPerDay: 10,
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  skipMemorized: false,
};

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function loadSaved(): SavedPlan {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULTS;
    const parsed = JSON.parse(raw) as Partial<SavedPlan>;
    return {
      ...DEFAULTS,
      ...parsed,
      weekdays: Array.isArray(parsed.weekdays) && parsed.weekdays.length > 0 ? parsed.weekdays : DEFAULTS.weekdays,
    };
  } catch {
    return DEFAULTS;
  }
}

/** Surah numbers the Hifz Tracker marks as memorized (its own storage key). */
function loadMemorizedSurahs(): Set<number> {
  try {
    const raw = localStorage.getItem(TRACKER_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as Record<string, string>;
    const out = new Set<number>();
    for (const [key, value] of Object.entries(parsed)) {
      if (value === 'memorized') out.add(Number(key));
    }
    return out;
  } catch {
    return new Set();
  }
}

function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

function parseISO(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function addDays(d: Date, n: number): Date {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

interface Segment {
  surah: number;
  from: number;
  to: number;
}

function surahByNumber(n: number) {
  return SURAHS.find((s) => s.number === n);
}

/** The ayah ranges to memorize for the chosen scope. Exact — juz boundaries come from the canonical juz starts. */
function buildSegments(input: SavedPlan, memorized: Set<number>): Segment[] {
  const segs: Segment[] = [];
  const skip = input.skipMemorized ? memorized : new Set<number>();
  const push = (surah: number, from: number, to: number) => {
    if (skip.has(surah) || from > to) return;
    segs.push({ surah, from, to });
  };

  if (input.scope === 'whole') {
    for (const s of SURAHS) push(s.number, 1, s.ayahs);
  } else if (input.scope === 'surahs') {
    const a = Math.min(input.fromSurah, input.toSurah);
    const b = Math.max(input.fromSurah, input.toSurah);
    for (let n = a; n <= b; n += 1) {
      const s = surahByNumber(n);
      if (s) push(n, 1, s.ayahs);
    }
  } else {
    const a = Math.min(input.fromJuz, input.toJuz);
    const b = Math.max(input.fromJuz, input.toJuz);
    for (let j = a; j <= b; j += 1) {
      const start = JUZ_STARTS_LOCAL[j - 1];
      const end = j < 30 ? JUZ_STARTS_LOCAL[j] : { surah: 114, ayah: 7 };
      for (let n = start.surah; n <= end.surah; n += 1) {
        const s = surahByNumber(n);
        if (!s) continue;
        const from = n === start.surah ? start.ayah : 1;
        const to = n === end.surah ? end.ayah - 1 : s.ayahs;
        push(n, from, to);
      }
    }
  }
  return segs;
}

interface DayPlan {
  date: Date;
  portions: { surah: number; from: number; to: number }[];
  ayahs: number;
}

/** Split the segments across the given study dates, `perDay` ayahs each. */
function buildDayPlan(segments: Segment[], dates: Date[], perDay: number): DayPlan[] {
  const days: DayPlan[] = [];
  let segIdx = 0;
  let cursor = segments.length > 0 ? segments[0].from : 0;

  for (const date of dates) {
    let remaining = perDay;
    const portions: { surah: number; from: number; to: number }[] = [];
    while (remaining > 0 && segIdx < segments.length) {
      const seg = segments[segIdx];
      const take = Math.min(remaining, seg.to - cursor + 1);
      portions.push({ surah: seg.surah, from: cursor, to: cursor + take - 1 });
      remaining -= take;
      cursor += take;
      if (cursor > seg.to) {
        segIdx += 1;
        if (segIdx < segments.length) cursor = segments[segIdx].from;
      }
    }
    const ayahs = portions.reduce((sum, p) => sum + (p.to - p.from + 1), 0);
    days.push({ date, portions, ayahs });
    if (segIdx >= segments.length) break;
  }
  return days.filter((d) => d.ayahs > 0);
}

function portionText(p: { surah: number; from: number; to: number }): string {
  const s = surahByNumber(p.surah);
  if (!s) return '';
  const full = p.from === 1 && p.to === s.ayahs;
  return full ? s.englishName : `${s.englishName} ${p.from}–${p.to}`;
}

export default function HifzPlannerPage() {
  const [input, setInput] = useState<SavedPlan>(DEFAULTS);
  const [memorized, setMemorized] = useState<Set<number>>(new Set());
  const [error, setError] = useState('');

  useEffect(() => {
    setInput(loadSaved());
    setMemorized(loadMemorizedSurahs());
  }, []);

  const save = (next: SavedPlan) => {
    setInput(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — planner still works in memory */
    }
  };

  const update = (patch: Partial<SavedPlan>) => {
    setError('');
    save({ ...input, ...patch });
  };

  const toggleWeekday = (day: number) => {
    const next = input.weekdays.includes(day)
      ? input.weekdays.filter((d) => d !== day)
      : [...input.weekdays, day].sort();
    if (next.length === 0) {
      setError('Pick at least one day of the week to study on.');
      return;
    }
    update({ weekdays: next });
  };

  const resetPlan = () => {
    setError('');
    save(DEFAULTS);
  };

  const plan = useMemo(() => {
    const empty = {
      error: '',
      totalAyahs: 0,
      perDay: 0,
      days: [] as DayPlan[],
      startDate: undefined as Date | undefined,
      finishDate: undefined as Date | undefined,
    };
    const today = startOfToday();
    const segments = buildSegments(input, memorized);
    const totalAyahs = segments.reduce((sum, s) => sum + (s.to - s.from + 1), 0);
    if (totalAyahs === 0) {
      return { ...empty, error: 'Nothing left to plan — every surah in this scope is already marked memorized in your Hifz Tracker.' };
    }

    const isStudyDay = (d: Date) => input.weekdays.includes(d.getDay());

    if (input.mode === 'byDate') {
      const target = parseISO(input.targetDate);
      if (!target) return { ...empty, error: 'Pick a target date to finish by.' };
      if (target <= today) return { ...empty, error: 'Pick a target date in the future.' };
      const dates: Date[] = [];
      for (let d = new Date(today); d <= target; d = addDays(d, 1)) {
        if (isStudyDay(d)) dates.push(new Date(d));
      }
      if (dates.length === 0) return { ...empty, error: 'No study days fall before that date with the days you picked.' };
      const perDay = Math.ceil(totalAyahs / dates.length);
      const days = buildDayPlan(segments, dates, perDay);
      return {
        ...empty,
        totalAyahs,
        perDay,
        days,
        startDate: days[0]?.date,
        finishDate: days[days.length - 1]?.date,
      };
    }

    const perDay = Math.max(1, Math.floor(input.ayahsPerDay) || 1);
    const neededDays = Math.ceil(totalAyahs / perDay);
    const dates: Date[] = [];
    for (let d = new Date(today); dates.length < neededDays; d = addDays(d, 1)) {
      if (isStudyDay(d)) dates.push(new Date(d));
    }
    const days = buildDayPlan(segments, dates, perDay);
    return {
      ...empty,
      totalAyahs,
      perDay,
      days,
      startDate: days[0]?.date,
      finishDate: days[days.length - 1]?.date,
    };
  }, [input, memorized]);

  const todayISO = toISODate(startOfToday());
  const todayPlan = plan.days.find((d) => toISODate(d.date) === todayISO);
  const nextPlan = !todayPlan ? plan.days.find((d) => d.date >= startOfToday()) : undefined;

  const weeks = useMemo(() => {
    if (!plan.days) return [];
    const out: { start: Date; end: Date; portions: string; ayahs: number; cumulative: number }[] = [];
    let running = 0;
    for (let i = 0; i < plan.days.length; i += 7) {
      const chunk = plan.days.slice(i, i + 7);
      const ayahs = chunk.reduce((sum, d) => sum + d.ayahs, 0);
      running += ayahs;
      const seen = new Map<number, { from: number; to: number }>();
      for (const d of chunk) {
        for (const p of d.portions) {
          const cur = seen.get(p.surah);
          if (cur) cur.to = p.to;
          else seen.set(p.surah, { from: p.from, to: p.to });
        }
      }
      const parts = [...seen.entries()].map(([n, r]) => portionText({ surah: n, from: r.from, to: r.to }));
      const shown = parts.slice(0, 3).join(' · ') + (parts.length > 3 ? ` · +${parts.length - 3} more` : '');
      out.push({
        start: chunk[0].date,
        end: chunk[chunk.length - 1].date,
        portions: shown,
        ayahs,
        cumulative: Math.round((running / plan.totalAyahs) * 100),
      });
    }
    return out;
  }, [plan]);

  const scopeLabel =
    input.scope === 'whole'
      ? 'the whole Quran (114 surahs)'
      : input.scope === 'surahs'
        ? `Surah ${Math.min(input.fromSurah, input.toSurah)} to ${Math.max(input.fromSurah, input.toSurah)}`
        : `Juz ${Math.min(input.fromJuz, input.toJuz)} to ${Math.max(input.fromJuz, input.toJuz)}`;

  return (
    <ToolLayout
      title="Hifz Planner"
      description="Plan your Quran memorization free — pick a finish date or a daily pace and get a day-by-day plan for the whole Quran, a surah range or a juz range. Saved on your device, no sign-up."
      path="/tools/hifz-planner"
      eyebrow="Free Tool — Hifz Planner"
      intro="Tell the planner what you want to memorize and how fast you want to go, and it builds your day-by-day plan — which surah, which ayahs, and when you finish. Everything is calculated on your device."
      currentSlug="hifz-planner"
    >
      {/* Form */}
      <div className="tool-panel p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="tool-icon-tile">
            <CalendarCheck size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Build your plan</p>
            <p className="mt-1 text-lg font-bold">What do you want to memorize?</p>
          </div>
        </div>

        {/* Scope */}
        <div className="mt-6">
          <p className="text-sm font-bold">Memorize</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="What to memorize">
            {(
              [
                ['whole', 'Whole Quran'],
                ['surahs', 'A surah range'],
                ['juz', 'A juz range'],
              ] as [Scope, string][]
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => update({ scope: value })}
                aria-pressed={input.scope === value}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  input.scope === value ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {input.scope === 'surahs' && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2 font-semibold">
                From surah
                <input
                  type="number"
                  min={1}
                  max={114}
                  value={input.fromSurah}
                  onChange={(e) => update({ fromSurah: Math.min(114, Math.max(1, Number(e.target.value) || 1)) })}
                  className="w-20 rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 text-center font-bold outline-none focus:border-[#0E745E]"
                />
              </label>
              <label className="flex items-center gap-2 font-semibold">
                to surah
                <input
                  type="number"
                  min={1}
                  max={114}
                  value={input.toSurah}
                  onChange={(e) => update({ toSurah: Math.min(114, Math.max(1, Number(e.target.value) || 1)) })}
                  className="w-20 rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 text-center font-bold outline-none focus:border-[#0E745E]"
                />
              </label>
              <span className="tool-muted">
                {surahByNumber(Math.min(input.fromSurah, input.toSurah))?.englishName} →{' '}
                {surahByNumber(Math.max(input.fromSurah, input.toSurah))?.englishName}
              </span>
            </div>
          )}
          {input.scope === 'juz' && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
              <label className="flex items-center gap-2 font-semibold">
                From juz
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={input.fromJuz}
                  onChange={(e) => update({ fromJuz: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })}
                  className="w-20 rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 text-center font-bold outline-none focus:border-[#0E745E]"
                />
              </label>
              <label className="flex items-center gap-2 font-semibold">
                to juz
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={input.toJuz}
                  onChange={(e) => update({ toJuz: Math.min(30, Math.max(1, Number(e.target.value) || 1)) })}
                  className="w-20 rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 text-center font-bold outline-none focus:border-[#0E745E]"
                />
              </label>
            </div>
          )}
          {memorized.size > 0 && (
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={input.skipMemorized}
                onChange={(e) => update({ skipMemorized: e.target.checked })}
                className="h-4 w-4 accent-[#0E745E]"
              />
              Skip the {memorized.size} surah{memorized.size === 1 ? '' : 's'} I already memorized in my Hifz Tracker
            </label>
          )}
        </div>

        {/* Mode */}
        <div className="mt-8">
          <p className="text-sm font-bold">How do you want to pace it?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pacing mode">
            <button
              type="button"
              onClick={() => update({ mode: 'byDate' })}
              aria-pressed={input.mode === 'byDate'}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                input.mode === 'byDate' ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
              }`}
            >
              Finish by a date
            </button>
            <button
              type="button"
              onClick={() => update({ mode: 'byPace' })}
              aria-pressed={input.mode === 'byPace'}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                input.mode === 'byPace' ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
              }`}
            >
              A fixed amount each day
            </button>
          </div>
          {input.mode === 'byDate' ? (
            <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
              I want to finish by
              <input
                type="date"
                value={input.targetDate}
                onChange={(e) => update({ targetDate: e.target.value })}
                className="rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 font-bold outline-none focus:border-[#0E745E]"
              />
            </label>
          ) : (
            <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold">
              I can memorize
              <input
                type="number"
                min={1}
                max={6236}
                value={input.ayahsPerDay}
                onChange={(e) => update({ ayahsPerDay: Math.min(6236, Math.max(1, Number(e.target.value) || 1)) })}
                className="w-24 rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 text-center font-bold outline-none focus:border-[#0E745E]"
              />
              ayahs a day
              <span className="tool-muted font-medium">
                (5, 10 or 20 is a steady pace for most people)
              </span>
            </label>
          )}
        </div>

        {/* Weekdays */}
        <div className="mt-8">
          <p className="text-sm font-bold">Which days will you study?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Study days">
            {WEEKDAY_LABELS.map((label, day) => (
              <button
                key={label}
                type="button"
                onClick={() => toggleWeekday(day)}
                aria-pressed={input.weekdays.includes(day)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  input.weekdays.includes(day) ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={resetPlan} className="tool-chip">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
          </button>
          <Link to="/tools/hifz-tracker" className="tool-chip">
            <BookMarked className="h-4 w-4" aria-hidden="true" /> Mark progress in the Hifz Tracker
          </Link>
        </div>
      </div>

      {/* Results */}
      <div className="mt-8">
        {error && (
          <p className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{error}</p>
        )}
        {plan.error && (
          <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-800">{plan.error}</p>
        )}
        {plan.days && plan.startDate && plan.finishDate && (
          <>
            <div className="tool-panel p-6 sm:p-8">
              <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Your plan</p>
              <p className="mt-2 text-2xl font-bold leading-snug">
                {plan.totalAyahs.toLocaleString()} ayahs · {plan.perDay} a day · finish {formatDate(plan.finishDate)}
              </p>
              <p className="tool-muted mt-2 text-sm leading-relaxed">
                Memorizing {scopeLabel}, studying {input.weekdays.length} day{input.weekdays.length === 1 ? '' : 's'} a
                week, from {formatDate(plan.startDate)} to {formatDate(plan.finishDate)} — {plan.days.length} study days
                in total.
                {input.scope === 'whole' && (
                  <>
                    {' '}That is about {(plan.perDay / AYAHS_PER_PAGE).toFixed(1)} pages a day in a standard 604-page
                    Madani mushaf (approximate — pages vary by edition).
                  </>
                )}
              </p>
              <div className="mt-4 h-2.5 w-full max-w-md overflow-hidden rounded-full bg-[#071A16]/10">
                <div className="h-full w-full rounded-full bg-[#0E745E]" />
              </div>
              {todayPlan ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#071A16]/5 p-4">
                  <p className="text-sm leading-relaxed">
                    <span className="font-bold">Today’s portion ({plan.perDay} ayahs):</span>{' '}
                    {todayPlan.portions.map(portionText).join(' · ')}
                  </p>
                  <Link
                    to={`/quran/${todayPlan.portions[0].surah}?ayah=${todayPlan.portions[0].from}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
                  >
                    Open it in the Quran reader
                  </Link>
                </div>
              ) : nextPlan ? (
                <p className="mt-6 rounded-2xl bg-[#071A16]/5 p-4 text-sm leading-relaxed">
                  <span className="font-bold">Next study day — {formatDate(nextPlan.date)}:</span>{' '}
                  {nextPlan.portions.map(portionText).join(' · ')}
                </p>
              ) : null}
            </div>

            {/* Weekly schedule */}
            <div className="tool-panel mt-6 overflow-hidden">
              <div className="border-b border-[var(--border-muted)] px-6 py-4">
                <p className="text-lg font-bold">Week by week</p>
                <p className="tool-muted text-sm">Your portions, one week at a time — {weeks.length} week{weeks.length === 1 ? '' : 's'} in total.</p>
              </div>
              <div className="max-h-[480px] overflow-y-auto">
                <table className="w-full text-left text-sm">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-[var(--border-muted)]">
                      <th className="px-6 py-3 font-bold">Week</th>
                      <th className="px-6 py-3 font-bold">Dates</th>
                      <th className="px-6 py-3 font-bold">Memorize</th>
                      <th className="px-6 py-3 text-right font-bold">Ayahs</th>
                      <th className="px-6 py-3 text-right font-bold">Done</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeks.map((w, i) => (
                      <tr key={i} className="border-b border-[var(--border-muted)] last:border-0">
                        <td className="px-6 py-3 font-bold">{i + 1}</td>
                        <td className="whitespace-nowrap px-6 py-3">
                          {formatDate(w.start)} – {formatDate(w.end)}
                        </td>
                        <td className="px-6 py-3">{w.portions}</td>
                        <td className="px-6 py-3 text-right font-semibold">{w.ayahs}</td>
                        <td className="px-6 py-3 text-right font-semibold">{w.cumulative}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      <p className="tool-muted mt-8 text-center text-sm leading-relaxed">
        “The most beloved deeds to Allah are those done most consistently, even if they are small.” — Sahih
        al-Bukhari 6464. A plan is a guide, not a race: revise as you go, and mark each surah in the{' '}
        <Link to="/tools/hifz-tracker" className="font-bold tool-emerald-text">
          Hifz Tracker
        </Link>{' '}
        as you finish it.
      </p>
      <p className="tool-muted mt-2 text-center text-xs leading-relaxed">
        Your plan is calculated on your device — nothing is saved or sent anywhere.
      </p>
    </ToolLayout>
  );
}

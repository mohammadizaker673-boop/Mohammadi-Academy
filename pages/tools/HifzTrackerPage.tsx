import { useEffect, useMemo, useState } from 'react';
import { BookMarked, Check, RotateCcw, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import ToolLayout from './ToolLayout';
import { SURAHS } from '../../data/surahMeta';

type Status = 'none' | 'learning' | 'memorized';

const STORAGE_KEY = 'ma-hifz-tracker-v1';
const TOTAL_AYAHS = 6236;

type Filter = 'all' | 'none' | 'learning' | 'memorized';

const FILTER_LABELS: Record<Filter, string> = {
  all: 'All surahs',
  none: 'Not started',
  learning: 'Learning',
  memorized: 'Memorized',
};

function loadStatuses(): Record<number, Status> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    const out: Record<number, Status> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === 'learning' || value === 'memorized') out[Number(key)] = value;
    }
    return out;
  } catch {
    return {};
  }
}

const NEXT_STATUS: Record<Status, Status> = {
  none: 'learning',
  learning: 'memorized',
  memorized: 'none',
};

const STATUS_LABEL: Record<Status, string> = {
  none: 'Not started',
  learning: 'Learning',
  memorized: 'Memorized',
};

export default function HifzTrackerPage() {
  const [statuses, setStatuses] = useState<Record<number, Status>>({});
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  useEffect(() => {
    setStatuses(loadStatuses());
  }, []);

  const save = (next: Record<number, Status>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — tracking still works in memory */
    }
  };

  const cycleStatus = (surahNumber: number) => {
    setStatuses((prev) => {
      const next = { ...prev };
      const current: Status = next[surahNumber] ?? 'none';
      const updated = NEXT_STATUS[current];
      if (updated === 'none') delete next[surahNumber];
      else next[surahNumber] = updated;
      save(next);
      return next;
    });
  };

  const resetProgress = () => {
    setStatuses({});
    save({});
  };

  const memorizedCount = useMemo(
    () => SURAHS.filter((s) => statuses[s.number] === 'memorized').length,
    [statuses],
  );
  const learningCount = useMemo(
    () => SURAHS.filter((s) => statuses[s.number] === 'learning').length,
    [statuses],
  );
  const memorizedAyahs = useMemo(
    () => SURAHS.filter((s) => statuses[s.number] === 'memorized').reduce((sum, s) => sum + s.ayahs, 0),
    [statuses],
  );
  const ayahPercent = Math.round((memorizedAyahs / TOTAL_AYAHS) * 100);

  const nextUp = useMemo(
    () => SURAHS.find((s) => statuses[s.number] !== 'memorized'),
    [statuses],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SURAHS.filter((s) => {
      if (filter !== 'all' && (statuses[s.number] ?? 'none') !== filter) return false;
      if (!q) return true;
      return (
        s.englishName.toLowerCase().includes(q) ||
        s.arabicName.includes(query.trim()) ||
        String(s.number) === q
      );
    });
  }, [statuses, query, filter]);

  return (
    <ToolLayout
      title="Hifz Tracker"
      description="Track your Quran memorization free — mark each surah as learning or memorized and watch your progress toward all 114 surahs. Saved on your device, no sign-up."
      path="/tools/hifz-tracker"
      eyebrow="Free Tool — Hifz Tracker"
      intro="Mark each surah as you learn it and memorize it — your progress is saved on your device, and nothing is sent anywhere. Tap a surah to move it from Not started to Learning to Memorized."
      currentSlug="hifz-tracker"
    >
      {/* Progress */}
      <div className="tool-panel p-6 sm:p-8">
        <div className="sm:flex sm:items-start sm:justify-between sm:gap-6">
          <div className="flex items-start gap-4">
            <span className="tool-icon-tile">
              <BookMarked size={22} />
            </span>
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Your memorization</p>
              <p className="mt-1 text-lg font-bold">
                {memorizedCount} of 114 surahs memorized
                <span className="tool-muted ml-2 text-sm font-medium">
                  · {memorizedAyahs.toLocaleString()} of {TOTAL_AYAHS.toLocaleString()} ayahs ({ayahPercent}%)
                </span>
              </p>
              <div className="mt-3 h-2.5 w-72 max-w-full overflow-hidden rounded-full bg-[#071A16]/10">
                <div
                  className="h-full rounded-full bg-[#0E745E] transition-all"
                  style={{ width: `${ayahPercent}%` }}
                />
              </div>
              <p className="tool-muted mt-3 text-sm">
                {learningCount} surah{learningCount === 1 ? '' : 's'} in progress ·{' '}
                {114 - memorizedCount - learningCount} not started yet
              </p>
            </div>
          </div>
          {memorizedCount + learningCount > 0 && (
            <button type="button" onClick={resetProgress} className="tool-chip mt-4 sm:mt-0">
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
            </button>
          )}
        </div>
        {nextUp && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#071A16]/5 p-4">
            <p className="text-sm leading-relaxed">
              <span className="font-bold">Next up:</span> Surah {nextUp.number} — {nextUp.englishName}{' '}
              <span dir="rtl" className="font-quran">
                {nextUp.arabicName}
              </span>{' '}
              ({nextUp.ayahs} ayahs)
            </p>
            <Link
              to={`/quran/${nextUp.number}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
            >
              Open it in the Quran reader
            </Link>
          </div>
        )}
        {!nextUp && (
          <p className="mt-6 rounded-2xl bg-[#0E745E]/10 p-4 text-sm font-bold text-[#0E745E]">
            MashaAllah — all 114 surahs memorized! May Allah bless your hifz and keep it firm.
          </p>
        )}
      </div>

      {/* Search + filter */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search surahs</span>
          <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#071A16]/40" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or surah number…"
            className="w-full rounded-full border border-[var(--border-muted)] bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-[#0E745E]"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(FILTER_LABELS) as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                filter === f ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
              }`}
            >
              {FILTER_LABELS[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Surah list */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {visible.map((s) => {
          const status: Status = statuses[s.number] ?? 'none';
          return (
            <button
              key={s.number}
              type="button"
              onClick={() => cycleStatus(s.number)}
              aria-pressed={status !== 'none'}
              className={`tool-card flex items-center gap-4 p-4 text-left ${
                status === 'memorized' ? 'border-[#0E745E]/60 bg-[#0E745E]/5' : ''
              }`}
            >
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                  status === 'memorized'
                    ? 'bg-[#0E745E] text-white'
                    : status === 'learning'
                      ? 'bg-[#C89B3C]/20 text-[#8a6a1d]'
                      : 'bg-[#071A16]/5 text-[#071A16]/70'
                }`}
              >
                {status === 'memorized' ? <Check size={18} aria-label="Memorized" /> : s.number}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base font-bold">
                  {s.number}. {s.englishName}
                </span>
                <span className="tool-muted block text-sm">
                  {s.ayahs} ayahs · {STATUS_LABEL[status]}
                </span>
              </span>
              <span dir="rtl" className="shrink-0 font-quran text-2xl text-[#071A16]">
                {s.arabicName}
              </span>
            </button>
          );
        })}
      </div>
      {visible.length === 0 && (
        <p className="tool-muted mt-6 text-center text-sm">No surah matches your search.</p>
      )}

      <p className="tool-muted mt-8 text-center text-xs leading-relaxed">
        Your progress is calculated on your device — nothing is saved or sent anywhere.
      </p>
    </ToolLayout>
  );
}

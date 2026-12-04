import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Bookmark, ChevronRight, History, Search, X } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';
import { JUZ_STARTS, fetchSurahList, SurahMeta } from '../services/quranApi';
import {
  clearHistory,
  clearLastRead,
  loadBookmarks,
  loadHistory,
  loadLastRead,
  removeBookmark,
  HistoryEntry,
  LastRead,
  QuranBookmark,
} from '../services/quranReading';

type Tab = 'surahs' | 'juz';

const REV_LABEL: Record<string, string> = { Meccan: 'Makki', Medinan: 'Madani' };

const QuranPage: React.FC = () => {
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loadToken, setLoadToken] = useState(0);
  const [tab, setTab] = useState<Tab>('surahs');
  const [query, setQuery] = useState('');
  const [lastRead, setLastRead] = useState<LastRead | null>(() => loadLastRead());
  const [bookmarks, setBookmarks] = useState<QuranBookmark[]>(() => loadBookmarks());
  const [history, setHistory] = useState<HistoryEntry[]>(() => loadHistory());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchSurahList()
      .then((list) => {
        if (!cancelled) setSurahs(list);
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Could not load the surah list.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [loadToken]);

  const surahByNumber = useMemo(() => {
    const map = new Map<number, SurahMeta>();
    for (const s of surahs ?? []) map.set(s.number, s);
    return map;
  }, [surahs]);

  const filteredSurahs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return surahs ?? [];
    return (surahs ?? []).filter((s) => {
      if (String(s.number) === q || String(s.number).startsWith(q)) return true;
      return (
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(query.trim())
      );
    });
  }, [surahs, query]);

  const dismissLastRead = () => {
    clearLastRead();
    setLastRead(null);
  };

  const removeSavedBookmark = (surah: number, ayah: number) => {
    setBookmarks(removeBookmark(surah, ayah));
  };

  const clearReadingHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const formatSavedDate = (ts: number) =>
    new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <Seo
        title="Read the Holy Quran — Free Quran Reader"
        description="Read the complete Holy Quran online for free — Arabic text, English translation, transliteration and audio recitation by Mishary Rashid Alafasy. 114 surahs and 30 juz."
        path="/quran"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center">
          <span className="eyebrow">The Holy Quran — Free for Everyone</span>
          <h1 className="font-display mt-4 text-4xl font-bold md:text-5xl">Read the Holy Quran</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[#071A16]/60">
            The complete Quran with Arabic text, English translation, transliteration
            and audio recitation — free for everyone, no account needed.
          </p>
          <p className="mx-auto mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-bold uppercase tracking-wider text-[#071A16]/45">
            <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1">114 Surahs</span>
            <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1">6,236 Ayahs</span>
            <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1">30 Juz</span>
            <span className="rounded-full border border-[#E5E7EB] bg-white px-3 py-1">Recitation by Mishary Alafasy</span>
          </p>
        </div>

        {/* Continue reading */}
        {lastRead && (
          <div className="mx-auto mt-10 max-w-3xl rounded-[1.5rem] bg-[#071A16] p-6 text-white shadow-xl sm:flex sm:items-center sm:justify-between sm:gap-6">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/20 text-[#E5B85B]">
                <BookOpen size={22} />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E5B85B]">Continue reading</p>
                <p className="mt-1 font-display text-xl font-bold">
                  Surah {lastRead.englishName} <span className="font-quran font-normal">— {lastRead.surahName}</span>
                </p>
                <p className="mt-0.5 text-sm text-white/60">Ayah {lastRead.ayah}</p>
              </div>
            </div>
            <div className="mt-5 flex items-center gap-3 sm:mt-0">
              <Link
                to={`/quran/${lastRead.surah}?ayah=${lastRead.ayah}`}
                className="btn-gold !px-6 !py-3"
              >
                Resume
                <ChevronRight size={15} />
              </Link>
              <button
                type="button"
                onClick={dismissLastRead}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white/70 transition-colors hover:border-white/50 hover:text-white"
                aria-label="Clear saved position"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Your bookmarks */}
        {bookmarks.length > 0 && (
          <div className="mx-auto mt-8 max-w-3xl rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/15 text-[#A87E2C]">
                <Bookmark size={18} />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0E745E]">Your bookmarks</p>
                <p className="mt-0.5 text-sm font-semibold text-[#071A16]/60">
                  {bookmarks.length} saved ayah{bookmarks.length === 1 ? '' : 's'} — tap the bookmark on any ayah
                  to add or remove one.
                </p>
              </div>
            </div>
            <ul className="mt-4 divide-y divide-[#E5E7EB]">
              {bookmarks.map((b) => (
                <li key={`${b.surah}:${b.ayah}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/quran/${b.surah}?ayah=${b.ayah}`}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="block truncate text-sm font-bold text-[#071A16]">
                      Surah {b.englishName} — Ayah {b.ayah}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#071A16]/55">
                      Saved {formatSavedDate(b.savedAt)}
                    </span>
                  </Link>
                  <span dir="rtl" className="font-quran shrink-0 text-xl text-[#071A16]/85">
                    {b.surahName}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeSavedBookmark(b.surah, b.ayah)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E5E7EB] text-[#071A16]/60 transition-colors hover:border-red-300 hover:text-red-600"
                    aria-label={`Remove bookmark for Surah ${b.englishName}, ayah ${b.ayah}`}
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recently read */}
        {history.length > 0 && (
          <div className="mx-auto mt-8 max-w-3xl rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E745E]/10 text-[#0E745E]">
                <History size={18} />
              </span>
              <div className="flex-1">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0E745E]">Recently read</p>
                <p className="mt-0.5 text-sm font-semibold text-[#071A16]/60">
                  The surahs you opened most recently — saved on this device only.
                </p>
              </div>
              <button
                type="button"
                onClick={clearReadingHistory}
                className="shrink-0 rounded-full border border-[#E5E7EB] px-3 py-1.5 text-xs font-bold text-[#071A16]/60 transition-colors hover:border-red-300 hover:text-red-600"
              >
                Clear history
              </button>
            </div>
            <ul className="mt-4 divide-y divide-[#E5E7EB]">
              {history.map((h) => (
                <li key={h.surah} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Link
                    to={`/quran/${h.surah}?ayah=${h.ayah}`}
                    className="min-w-0 flex-1 text-left"
                  >
                    <span className="block truncate text-sm font-bold text-[#071A16]">
                      Surah {h.englishName} — Ayah {h.ayah}
                    </span>
                    <span className="mt-0.5 block text-xs text-[#071A16]/55">
                      Read {formatSavedDate(h.visitedAt)}
                    </span>
                  </Link>
                  <span dir="rtl" className="font-quran shrink-0 text-xl text-[#071A16]/85">
                    {h.surahName}
                  </span>
                  <ChevronRight size={16} className="shrink-0 text-[#071A16]/30" />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Tabs */}
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setTab('surahs')}
            className={`chip !px-5 !py-2.5 !text-sm ${tab === 'surahs' ? 'active' : ''}`}
            aria-pressed={tab === 'surahs'}
          >
            Surahs
          </button>
          <button
            type="button"
            onClick={() => setTab('juz')}
            className={`chip !px-5 !py-2.5 !text-sm ${tab === 'juz' ? 'active' : ''}`}
            aria-pressed={tab === 'juz'}
          >
            Juz (30 Parts)
          </button>
        </div>

        {tab === 'surahs' && (
          <>
            {/* Search */}
            <div className="relative mx-auto mt-8 max-w-xl">
              <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#071A16]/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by surah name or number — e.g. Yasin or 36"
                aria-label="Search surahs"
                className="w-full rounded-full border border-[#E5E7EB] bg-white py-3.5 pl-11 pr-4 text-sm font-semibold text-[#071A16] shadow-sm outline-none placeholder:text-[#071A16]/40 focus:border-[#0E745E]"
              />
            </div>

            {loading && (
              <div className="flex flex-col items-center gap-3 py-20 text-[#071A16]/60">
                <span className="h-10 w-10 animate-spin rounded-full border-4 border-[#0E745E]/20 border-t-[#0E745E]" />
                <p className="text-sm font-semibold">Loading the surahs…</p>
              </div>
            )}

            {error && !loading && (
              <div className="mx-auto mt-8 max-w-xl rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
                <AlertTriangle size={24} className="mx-auto text-red-500" />
                <p className="mt-3 font-bold text-red-700">Could not load the Quran</p>
                <p className="mt-1 text-sm text-red-600/80">{error}</p>
                <button
                  type="button"
                  onClick={() => setLoadToken((t) => t + 1)}
                  className="btn-emerald mt-5 !px-6 !py-3"
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && filteredSurahs.length === 0 && (
              <p className="py-16 text-center text-sm font-semibold text-[#071A16]/55">
                No surah matches “{query.trim()}”. Try a name like “Maryam” or a number like “19”.
              </p>
            )}

            {!loading && !error && filteredSurahs.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredSurahs.map((s) => (
                  <Link
                    key={s.number}
                    to={`/quran/${s.number}`}
                    className="card group flex items-center gap-4 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#C89B3C]/60"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#C89B3C]/50 bg-[#C89B3C]/10 text-sm font-extrabold text-[#A87E2C] transition-colors group-hover:border-[#C89B3C] group-hover:bg-[#C89B3C] group-hover:text-white dark:text-[#E5B85B]">
                      {s.number}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-extrabold text-[#071A16]">
                        {s.englishName}
                      </span>
                      <span className="block truncate text-xs font-semibold text-[#071A16]/55">
                        {s.englishNameTranslation}
                      </span>
                      <span className="mt-1 block text-[11px] font-bold uppercase tracking-wider tool-emerald-text">
                        {REV_LABEL[s.revelationType] ?? s.revelationType} · {s.numberOfAyahs} Ayahs
                      </span>
                    </span>
                    <span dir="rtl" className="font-quran shrink-0 text-right text-2xl leading-snug text-[#071A16]/85">
                      {s.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'juz' && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {JUZ_STARTS.map((j) => {
              const startSurah = surahByNumber.get(j.surah);
              return (
                <Link
                  key={j.juz}
                  to={`/quran/${j.surah}?ayah=${j.ayah}`}
                  className="card group flex items-center gap-4 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#C89B3C]/60"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#071A16] text-sm font-extrabold text-[#E5B85B]">
                    {j.juz}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-extrabold text-[#071A16]">Juz {j.juz}</span>
                    <span className="block truncate text-xs font-semibold text-[#071A16]/55">
                      Starts with Surah {startSurah ? startSurah.englishName : j.surah} · Ayah {j.ayah}
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-[#071A16]/30 transition-transform group-hover:translate-x-0.5 group-hover:text-[#0E745E]" />
                </Link>
              );
            })}
          </div>
        )}

        {/* Learning path — the reader is one step; the Hifz tools and the
            Arabic lab are the next ones, all free. */}
        <section className="tool-panel mt-12 p-7 text-center sm:p-8">
          <span className="tool-eyebrow">Keep Going</span>
          <h2 className="font-display mt-3 text-xl font-bold sm:text-2xl">
            Memorizing? Learning to read?
          </h2>
          <p className="tool-muted mx-auto mt-3 max-w-xl text-sm leading-relaxed">
            Plan your memorization day by day, track every surah you learn, or
            start from the Arabic letters — all free, all saved on your device.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/tools/hifz-planner" className="btn-emerald !px-5 !py-2.5 text-sm">
              Hifz Planner
            </Link>
            <Link to="/tools/hifz-tracker" className="btn-emerald !px-5 !py-2.5 text-sm">
              Hifz Tracker
            </Link>
            <Link to="/tools/arabic-learning" className="btn-emerald !px-5 !py-2.5 text-sm">
              Arabic Learning Lab
            </Link>
          </div>
        </section>

        <p className="mt-10 text-center text-xs text-[#071A16]/45">
          Quran text, translation and audio are provided free by the AlQuran Cloud API.
          Recitation: Mishary Rashid Alafasy. Translation: Sahih International.
        </p>
      </main>

      <PublicFooter />
    </div>
  );
};

export default QuranPage;

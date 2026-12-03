import { useEffect, useRef, useState } from 'react';
import { BookOpen, Loader2, Search } from 'lucide-react';
import ToolLayout from './ToolLayout';

interface VerseMatch {
  surahNumber: number;
  surahName: string;
  surahEnglishName: string;
  numberInSurah: number;
  globalNumber: number;
  english: string;
  arabic: string;
}

const API = 'https://api.alquran.cloud/v1';
const MAX_RESULTS = 10;
const ARABIC_RE = /[\u0600-\u06FF]/;

function isArabic(text: string): boolean {
  return ARABIC_RE.test(text);
}

export default function VerseSearchPage() {
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [results, setResults] = useState<VerseMatch[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);
  const runId = useRef(0);

  // Debounce the query so we do not hit the API on every keystroke.
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(query.trim()), 600);
    return () => window.clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (debounced.length < 3) {
      setResults([]);
      setTotalMatches(0);
      setSearched(false);
      setError(null);
      setLoading(false);
      return;
    }
    const myRun = ++runId.current;
    const arabic = isArabic(debounced);
    const searchEdition = arabic ? 'quran-uthmani' : 'en.sahih';
    const companionEdition = arabic ? 'en.sahih' : 'quran-uthmani';
    setLoading(true);
    setError(null);
    setSearched(true);

    (async () => {
      try {
        const res = await fetch(
          `${API}/search/${encodeURIComponent(debounced)}/all/${searchEdition}`,
        );
        if (!res.ok) throw new Error(`Search failed (${res.status})`);
        const json = await res.json();
        if (myRun !== runId.current) return;
        const matches = (json?.data?.matches ?? []) as Array<{
          number: number;
          text: string;
          surah: { number: number; englishName: string; name: string };
          numberInSurah: number;
        }>;
        setTotalMatches(Number(json?.data?.count ?? matches.length) || matches.length);
        const top = matches.slice(0, MAX_RESULTS);
        // Fetch the companion text (Arabic for English searches, English for Arabic searches).
        const enriched = await Promise.all(
          top.map(async (m) => {
            try {
              const r = await fetch(`${API}/ayah/${m.number}/${companionEdition}`);
              const j = await r.json();
              const companion = (j?.data?.text ?? '') as string;
              return {
                surahNumber: m.surah.number,
                surahName: m.surah.name,
                surahEnglishName: m.surah.englishName,
                numberInSurah: m.numberInSurah,
                globalNumber: m.number,
                english: arabic ? companion : m.text,
                arabic: arabic ? m.text : companion,
              } as VerseMatch;
            } catch {
              return {
                surahNumber: m.surah.number,
                surahName: m.surah.name,
                surahEnglishName: m.surah.englishName,
                numberInSurah: m.numberInSurah,
                globalNumber: m.number,
                english: arabic ? '' : m.text,
                arabic: arabic ? m.text : '',
              } as VerseMatch;
            }
          }),
        );
        if (myRun !== runId.current) return;
        setResults(enriched);
      } catch {
        if (myRun !== runId.current) return;
        setError(
          'The Quran search service could not be reached. Please check your connection and try again — no results have been made up.',
        );
        setResults([]);
        setTotalMatches(0);
      } finally {
        if (myRun === runId.current) setLoading(false);
      }
    })();
  }, [debounced]);

  return (
    <ToolLayout
      title="Quran Verse Search"
      description="Search the Holy Quran by keyword — in English or Arabic — and read matching verses with surah and ayah references, Arabic text and Sahih International English translation."
      path="/tools/quran-verse-search"
      eyebrow="Free Tool — Quran Verse Search"
      intro="Search the Quran by a word or phrase — in English (“mercy”, “patience”, “light”) or in Arabic. Results show the Arabic verse and the Sahih International English translation, with the surah and ayah number."
      currentSlug="quran-verse-search"
    >
      <div className="mx-auto max-w-2xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#071A16]/40" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a word or phrase — e.g. mercy, patience, light…"
            aria-label="Search the Quran"
            className="w-full rounded-full border border-[#071A16]/15 bg-white py-3 pl-12 pr-4 text-[#071A16] shadow-sm outline-none placeholder:text-[#071A16]/40 focus:border-[#0E745E] focus:ring-2 focus:ring-[#0E745E]/20"
          />
        </div>
        <p className="mt-3 text-center text-sm text-[#071A16]/60">
          Type at least 3 characters. Results come live from the free AlQuran Cloud API — the same source as our
          Quran reader.
        </p>
      </div>

      {loading && (
        <p className="mt-10 flex items-center justify-center gap-2 text-[#071A16]/70">
          <Loader2 className="h-5 w-5 animate-spin text-[#0E745E]" aria-hidden="true" /> Searching the Quran…
        </p>
      )}

      {error && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-red-200 bg-red-50 p-5 text-sm leading-relaxed text-red-800">
          {error}
        </div>
      )}

      {!loading && !error && searched && results.length === 0 && (
        <p className="mt-10 text-center text-[#071A16]/60">
          No verses matched “{debounced}”. Try a different word — for example “mercy”, “patience” or “guidance”.
        </p>
      )}

      {!loading && results.length > 0 && (
        <>
          <p className="mt-8 text-center text-sm text-[#071A16]/70">
            Found <span className="font-bold text-[#071A16]">{totalMatches}</span>{' '}
            {totalMatches === 1 ? 'verse' : 'verses'} matching “{debounced}” — showing the first {results.length}.
          </p>
          <div className="mx-auto mt-4 max-w-3xl space-y-5">
            {results.map((v) => (
              <article key={v.globalNumber} className="rounded-2xl border border-[#071A16]/10 bg-white p-5 shadow-sm md:p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0E745E]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Surah {v.surahEnglishName} ({v.surahNumber}) — Ayah {v.numberInSurah}
                </div>
                {v.arabic && (
                  <p dir="rtl" className="mt-4 text-right font-quran text-2xl leading-relaxed text-[#071A16] md:text-3xl">
                    {v.arabic}
                  </p>
                )}
                {v.english && <p className="mt-4 leading-relaxed text-[#071A16]/80">{v.english}</p>}
                <p className="mt-3 text-xs text-[#071A16]/50">
                  Quran {v.surahNumber}:{v.numberInSurah} · English translation: Sahih International
                </p>
              </article>
            ))}
          </div>
        </>
      )}
    </ToolLayout>
  );
}

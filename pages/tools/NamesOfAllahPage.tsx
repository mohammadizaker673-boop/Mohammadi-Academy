import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { NAMES_OF_ALLAH } from '../../data/namesOfAllah';

export default function NamesOfAllahPage() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAMES_OF_ALLAH;
    return NAMES_OF_ALLAH.filter(
      (n) =>
        n.transliteration.toLowerCase().includes(q) ||
        n.meaning.toLowerCase().includes(q) ||
        n.arabic.includes(query.trim()) ||
        String(n.n) === q,
    );
  }, [query]);

  return (
    <ToolLayout
      title="99 Names of Allah"
      description="All 99 Names of Allah (Asma ul Husna) with Arabic, transliteration and English meaning — free to read, search and reflect on."
      path="/tools/99-names-of-allah"
      eyebrow="Free Tool — Asma ul Husna"
      intro="Asma ul Husna — the Beautiful Names of Allah. Read them, learn their meanings, and call upon Allah by them."
      currentSlug="99-names-of-allah"
    >
      <div className="rounded-2xl border border-[#C89B3C]/40 bg-[#071A16] p-6 text-center shadow-sm md:p-8">
        <p dir="rtl" className="font-quran text-5xl leading-relaxed text-[#C89B3C] md:text-6xl">
          اللَّهُ
        </p>
        <p className="mt-2 text-lg font-semibold text-[#FAF8F3]">Allah</p>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#FAF8F3]/70">
          Allah is the supreme name of God — the one name that is never used for anyone else. The 99 names below
          describe His beautiful attributes.
        </p>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#FAF8F3]/70">
          “And to Allah belong the best names, so invoke Him by them.” — Quran 7:180 (Sahih International)
        </p>
      </div>

      <div className="relative mx-auto mt-8 max-w-2xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#071A16]/40" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a name or meaning — try “Merciful”, “King”, “Light”…"
          aria-label="Search the 99 names"
          className="w-full rounded-full border border-[#071A16]/15 bg-white py-3 pl-12 pr-4 text-[#071A16] shadow-sm outline-none placeholder:text-[#071A16]/40 focus:border-[#0E745E] focus:ring-2 focus:ring-[#0E745E]/20"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 text-center text-[#071A16]/60">
          No name matches “{query}”. Try a different word.
        </p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((n) => (
            <article
              key={n.n}
              className="rounded-2xl border border-[#071A16]/10 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E745E]/10 text-sm font-bold text-[#0E745E]">
                  {n.n}
                </span>
                <p dir="rtl" className="flex-1 text-right font-quran text-3xl leading-relaxed text-[#071A16]">
                  {n.arabic}
                </p>
              </div>
              <p className="mt-3 text-lg font-semibold text-[#071A16]">{n.transliteration}</p>
              <p className="text-sm text-[#071A16]/60">{n.meaning}</p>
            </article>
          ))}
        </div>
      )}

      <p className="mt-8 rounded-xl bg-[#071A16]/5 p-4 text-sm leading-relaxed text-[#071A16]/70">
        A note on the list: these are the 99 names from the well-known narration in Jami` at-Tirmidhi (narrated
        by al-Walid ibn Muslim). Scholars differ on some names in this list — a small number are not found as
        divine names in the Quran by some scholars — but this is the list most Muslims learn. The meanings above
        are short translations; each name carries a depth that no single English word can hold.
      </p>
    </ToolLayout>
  );
}

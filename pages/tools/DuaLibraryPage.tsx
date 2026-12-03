import React, { useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Search } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { DUAS, DUA_CATEGORIES } from '../../data/duas';

/**
 * /tools/duas — authentic daily duas with Arabic (Amiri Quran font,
 * proper RTL), transliteration and English translation. Every Arabic
 * text was verified against sunnah.com (Hisn al-Muslim) or the Quran
 * itself before publishing — see data/duas.ts for sources.
 */
const DuaLibraryPage: React.FC = () => {
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DUAS.filter((d) => {
      if (category !== 'All' && d.category !== category) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.translation.toLowerCase().includes(q) ||
        d.transliteration.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <ToolLayout
      title="Dua Library"
      description="Authentic daily duas with Arabic, transliteration and English translation — for waking up, eating, entering your home, the mosque, travelling and more. Free, no sign-up."
      path="/tools/duas"
      eyebrow="Free Tool — Dua Library"
      intro="Authentic duas for everyday moments, from Fortress of the Muslim (Hisn al-Muslim) and the Quran — with the Arabic text, how to say it, and what it means."
      currentSlug="duas"
    >
      {/* Filters */}
      <div className="mx-auto max-w-3xl">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[#071A16]/40"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search duas — try “sleep”, “travel”, “parents”…"
            className="w-full rounded-full border border-[#E5E7EB] bg-white py-3.5 pl-11 pr-5 text-sm font-semibold shadow-sm outline-none focus:border-primary-500"
          />
        </div>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {DUA_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                category === c
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-[#E5E7EB] bg-white hover:border-accent-500'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Dua cards */}
      {filtered.length === 0 ? (
        <p className="mt-12 text-center text-sm font-semibold text-[#071A16]/60">
          No duas match “{query}” in this category. Try another word.
        </p>
      ) : (
        <div className="mx-auto mt-10 grid max-w-5xl gap-6 md:grid-cols-2">
          {filtered.map((dua) => (
            <article
              key={dua.id}
              className="flex flex-col rounded-3xl border border-[#E5E7EB] bg-white p-7 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-accent-600">
                    {dua.category}
                  </span>
                  <h2 className="font-display mt-1 text-2xl font-bold">{dua.title}</h2>
                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                  <BookOpen size={18} />
                </span>
              </div>

              <p dir="rtl" className="font-quran mt-5 text-right text-3xl leading-relaxed text-[#071A16]">
                {dua.arabic}
              </p>
              {dua.arabic2 && (
                <p dir="rtl" className="font-quran mt-2 text-right text-2xl leading-relaxed text-[#071A16]/80">
                  {dua.arabic2}
                </p>
              )}

              <p className="mt-5 text-sm font-semibold italic leading-relaxed text-primary-700">
                {dua.transliteration}
              </p>
              {dua.transliteration2 && (
                <p className="mt-1 text-sm font-semibold italic leading-relaxed text-primary-700">
                  {dua.transliteration2}
                </p>
              )}

              <p className="mt-3 text-sm leading-relaxed text-[#071A16]/70">
                “{dua.translation}”
              </p>

              <p className="mt-3 text-xs leading-relaxed text-[#071A16]/50">
                {dua.when}
              </p>
              {dua.note && (
                <p className="mt-3 rounded-xl bg-[#FAF8F3] p-3 text-xs leading-relaxed text-[#071A16]/60">
                  {dua.note}
                </p>
              )}

              <a
                href={dua.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700"
              >
                Source: {dua.source} <ExternalLink size={12} />
              </a>
            </article>
          ))}
        </div>
      )}

      <p className="mx-auto mt-10 max-w-3xl text-center text-xs leading-relaxed text-[#071A16]/50">
        Arabic texts are quoted exactly from Fortress of the Muslim (Hisn
        al-Muslim) and the Holy Quran — each card links to its source so you
        can check it yourself. Transliterations are a pronunciation aid only;
        learn the Arabic from a teacher where you can.
      </p>
    </ToolLayout>
  );
};

export default DuaLibraryPage;

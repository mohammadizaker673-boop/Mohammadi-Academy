import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Quote } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { DAILY_HADITHS, hadithForDate } from '../../data/dailyHadiths';

export default function DailyHadithPage() {
  const today = useMemo(() => hadithForDate(new Date()), []);
  const [index, setIndex] = useState(today.index);

  const hadith = DAILY_HADITHS[index];
  const isToday = index === today.index;
  const dateLabel = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const prev = () => setIndex((i) => (i - 1 + DAILY_HADITHS.length) % DAILY_HADITHS.length);
  const next = () => setIndex((i) => (i + 1) % DAILY_HADITHS.length);

  return (
    <ToolLayout
      title="Daily Hadith"
      description="One authentic hadith every day from Imam an-Nawawi's Forty Hadith — with Arabic text, English translation and the source collection. Free, no account needed."
      path="/tools/daily-hadith"
      eyebrow="Free Tool — Daily Hadith"
      intro="One authentic hadith a day, from Imam an-Nawawi's Forty Hadith — a small collection every Muslim should know. A new hadith appears each day, on a two-week cycle."
      currentSlug="daily-hadith"
    >
      <div className="rounded-2xl border border-[#071A16]/10 bg-white p-6 shadow-sm md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] text-[#0E745E]">
            <Quote className="h-4 w-4" aria-hidden="true" />
            {isToday ? `Today's hadith — ${dateLabel}` : 'From the collection'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous hadith"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#071A16]/15 text-[#071A16] transition-colors hover:border-[#0E745E] hover:text-[#0E745E]"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next hadith"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#071A16]/15 text-[#071A16] transition-colors hover:border-[#0E745E] hover:text-[#0E745E]"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold text-[#071A16] md:text-3xl">{hadith.title}</h2>
        <p className="mt-1 text-sm text-[#071A16]/60">
          Hadith {hadith.nawawi} of Imam an-Nawawi's Forty Hadith · {index + 1} of {DAILY_HADITHS.length} in this
          collection
        </p>

        <p dir="rtl" className="mt-6 text-right font-quran text-2xl leading-loose text-[#071A16] md:text-3xl">
          {hadith.arabic}
        </p>
        <p className="mt-5 text-lg leading-relaxed text-[#071A16]/85">{hadith.english}</p>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#071A16]/10 pt-4">
          <p className="text-sm font-medium text-[#071A16]/70">{hadith.source}</p>
          <a
            href={hadith.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E745E] hover:underline"
          >
            Check it on sunnah.com <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="mt-6">
        <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#0E745E]">All hadiths in this set</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DAILY_HADITHS.map((h, i) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={index === i}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                index === i
                  ? 'border-[#0E745E] bg-[#0E745E] text-white'
                  : 'border-[#071A16]/15 bg-white text-[#071A16] hover:border-[#0E745E]'
              }`}
            >
              #{h.nawawi} · {h.title}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-[#071A16]/60">
          Every hadith here was checked word-for-word against sunnah.com before publishing. If you ever spot a
          mistake, please tell us — the words of the Prophet (peace be upon him) deserve exactness.
        </p>
      </div>
    </ToolLayout>
  );
}

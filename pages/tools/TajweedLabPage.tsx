import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, ChevronDown, RotateCcw, Volume2 } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { TAJWEED_RULES } from '../../data/tajweedRules';

const STORAGE_KEY = 'ma-tajweed-learned-v1';

function loadLearned(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export default function TajweedLabPage() {
  const [open, setOpen] = useState<string | null>('izhar');
  const [learned, setLearned] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setLearned(loadLearned());
  }, []);

  const save = (next: Set<string>) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
    } catch {
      /* storage unavailable — learning still works in memory */
    }
  };

  const toggleLearned = (id: string) => {
    setLearned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      save(next);
      return next;
    });
  };

  const resetProgress = () => {
    const next = new Set<string>();
    setLearned(next);
    save(next);
  };

  const learnedCount = useMemo(
    () => TAJWEED_RULES.filter((r) => learned.has(r.id)).length,
    [learned],
  );
  const progress = Math.round((learnedCount / TAJWEED_RULES.length) * 100);

  return (
    <ToolLayout
      title="Tajweed Learning Lab"
      description="Learn Tajweed free — the rules of beautiful Quran recitation: Izhar, Idgham, Iqlab, Ikhfa, Meem Saakinah, Ghunnah, Qalqalah, Madd and the heavy letters, each with a Quranic example. No sign-up, no payment."
      path="/tools/tajweed"
      eyebrow="Free Tool — Tajweed Learning Lab"
      intro="Tajweed is the set of rules that make Quran recitation sound as it was revealed — clear, flowing and beautiful. Learn one rule at a time, with a real example from the Quran for each."
      currentSlug="tajweed"
    >
      {/* Progress */}
      <div className="tool-panel p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-4">
          <span className="tool-icon-tile">
            <Volume2 size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Your progress</p>
            <p className="mt-1 text-lg font-bold">
              {learnedCount} of {TAJWEED_RULES.length} rules learned
              <span className="tool-muted ml-2 text-sm font-medium">({progress}%)</span>
            </p>
            <div className="mt-3 h-2.5 w-64 max-w-full overflow-hidden rounded-full bg-[#071A16]/10">
              <div
                className="h-full rounded-full bg-[#0E745E] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </div>
        {learnedCount > 0 && (
          <button type="button" onClick={resetProgress} className="tool-chip mt-4 sm:mt-0">
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
          </button>
        )}
      </div>

      {/* Rules */}
      <section className="mt-10">
        <span className="tool-eyebrow">The Rules</span>
        <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">Nine Rules, One Beautiful Recitation</h2>
        <p className="tool-muted mt-2 max-w-2xl text-sm leading-relaxed">
          Tap a rule to open it. Each one shows the letters it applies to, how it works, and a real
          example from the Quran with its surah and ayah — so you can open the Quran reader and hear
          it for yourself.
        </p>

        <div className="mt-6 space-y-4">
          {TAJWEED_RULES.map((rule, index) => {
            const isOpen = open === rule.id;
            const isLearned = learned.has(rule.id);
            return (
              <article key={rule.id} className="tool-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : rule.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-4 p-6 text-left"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#C89B3C]/50 bg-[#C89B3C]/10 font-display text-lg font-bold text-[#A87E2C]">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold leading-snug">
                      {rule.name}
                      {isLearned && (
                        <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-[#0E745E] px-2 py-0.5 align-middle text-[11px] font-extrabold uppercase tracking-wide text-white">
                          <Check size={11} aria-hidden="true" /> Learned
                        </span>
                      )}
                    </span>
                    <span className="tool-muted mt-0.5 block text-sm leading-relaxed">{rule.summary}</span>
                  </span>
                  <span dir="rtl" className="hidden font-quran text-2xl text-[#071A16]/70 sm:block">
                    {rule.arabic}
                  </span>
                  <ChevronDown
                    size={20}
                    aria-hidden="true"
                    className={`shrink-0 text-[#071A16]/50 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[var(--border-muted)] px-6 py-6 sm:px-8">
                    <p className="text-sm leading-relaxed text-[#071A16]/75">{rule.howTo}</p>

                    <div className="mt-5">
                      <p className="text-xs font-extrabold uppercase tracking-[0.15em] tool-emerald-text">
                        {rule.lettersLabel}
                      </p>
                      <div dir="rtl" className="mt-3 flex flex-wrap justify-end gap-2">
                        {rule.letters.map((letter) => (
                          <span
                            key={letter}
                            className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#C89B3C]/40 bg-[#C89B3C]/10 font-quran text-2xl text-[#071A16]"
                          >
                            {letter}
                          </span>
                        ))}
                      </div>
                    </div>

                    {rule.counts && (
                      <p className="mt-5 inline-block rounded-full bg-[#0E745E]/10 px-4 py-2 text-sm font-bold text-[#0E745E]">
                        {rule.counts}
                      </p>
                    )}

                    {/* Examples */}
                    <div className="mt-6 space-y-4">
                      {rule.examples.map((ex) => (
                        <div key={ex.arabic} className="rounded-2xl border border-[var(--border-muted)] bg-white p-5">
                          <p dir="rtl" lang="ar" className="font-quran text-right text-3xl leading-relaxed text-[#071A16]">
                            {ex.arabic}
                          </p>
                          <p className="mt-2 text-base font-bold tool-emerald-text">{ex.transliteration}</p>
                          <p className="tool-muted text-sm">
                            “{ex.meaning}” · <span className="font-bold text-[#071A16]/70">{ex.ref}</span>
                          </p>
                          <p className="mt-2 text-sm leading-relaxed text-[#071A16]/75">{ex.note}</p>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleLearned(rule.id)}
                      aria-pressed={isLearned}
                      className={`mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                        isLearned
                          ? 'bg-[#0E745E] text-white'
                          : 'border-2 border-[#0E745E] text-[#0E745E] hover:bg-[#0E745E]/5'
                      }`}
                    >
                      <Check size={16} aria-hidden="true" />
                      {isLearned ? 'Learned — tap to unmark' : 'Mark this rule as learned'}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="tool-panel mt-8 flex items-start gap-4 p-6">
          <span className="tool-icon-tile shrink-0">
            <BookOpen size={22} />
          </span>
          <p className="text-sm leading-relaxed text-[#071A16]/75">
            <span className="font-bold text-[#071A16]">Practise what you learned:</span> open the
            Quran reader and read Surah Al-Fatiha slowly — every one of these rules appears in those
            seven short ayahs. The article “Tajweed Rules Made Simple” explains the same rules with
            more examples.
          </p>
        </div>
      </section>
    </ToolLayout>
  );
}

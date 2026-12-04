import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Eye, EyeOff, Languages, RotateCcw } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { ARABIC_LETTERS, FIRST_WORDS, HARAKAAT } from '../../data/arabicLetters';

const STORAGE_KEY = 'ma-arabic-learned-v1';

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

export default function ArabicLearningPage() {
  const [selected, setSelected] = useState(0);
  const [learned, setLearned] = useState<Set<string>>(() => new Set());
  const [showAnswers, setShowAnswers] = useState(false);
  const [revealedWords, setRevealedWords] = useState<Set<number>>(new Set());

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

  const toggleLearned = (isolated: string) => {
    setLearned((prev) => {
      const next = new Set(prev);
      if (next.has(isolated)) next.delete(isolated);
      else next.add(isolated);
      save(next);
      return next;
    });
  };

  const resetProgress = () => {
    const next = new Set<string>();
    setLearned(next);
    save(next);
  };

  const toggleWord = (index: number) => {
    setRevealedWords((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const letter = ARABIC_LETTERS[selected];
  const learnedCount = useMemo(() => ARABIC_LETTERS.filter((l) => learned.has(l.isolated)).length, [learned]);
  const progress = Math.round((learnedCount / ARABIC_LETTERS.length) * 100);

  return (
    <ToolLayout
      title="Arabic Learning Laboratory"
      description="Learn the Arabic alphabet free — all 28 letters with names, sounds and shapes, the short vowels, and your first words to read. No sign-up, no payment."
      path="/tools/arabic-learning"
      eyebrow="Free Tool — Arabic Learning Laboratory"
      intro="Learn to read Arabic step by step: the 28 letters, the vowel marks, then your first words. Tap a letter to hear how it sounds — in words — and mark it learned as you go."
      currentSlug="arabic-learning"
    >
      {/* Progress */}
      <div className="tool-panel p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="flex items-start gap-4">
          <span className="tool-icon-tile">
            <Languages size={22} />
          </span>
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Your progress</p>
            <p className="mt-1 text-lg font-bold">
              {learnedCount} of 28 letters learned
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

      {/* Alphabet */}
      <section className="mt-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <span className="tool-eyebrow">Step 1 — The Alphabet</span>
            <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">The 28 Letters</h2>
            <p className="tool-muted mt-2 max-w-2xl text-sm leading-relaxed">
              Arabic is read from right to left. Tap any letter to see its name, its sound, and whether it is a
              sun letter or a moon letter — and whether it joins to the letter after it.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-7">
          {ARABIC_LETTERS.map((l, i) => (
            <button
              key={l.isolated}
              type="button"
              onClick={() => setSelected(i)}
              aria-pressed={selected === i}
              className={`relative rounded-2xl border p-4 text-center transition-all ${
                selected === i
                  ? 'border-[var(--tool-gold)] bg-[rgba(200,155,60,0.08)] shadow-sm'
                  : 'border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
              }`}
            >
              {learned.has(l.isolated) && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#0E745E] text-white">
                  <Check size={12} aria-label="Learned" />
                </span>
              )}
              <span dir="rtl" className="block font-quran text-4xl leading-snug text-[#071A16]">
                {l.isolated}
              </span>
              <span className="mt-1 block text-xs font-bold text-[#071A16]">{l.name}</span>
            </button>
          ))}
        </div>

        {/* Selected letter detail */}
        <div className="tool-panel mt-6 p-6 sm:p-8">
          <div className="sm:flex sm:items-start sm:gap-8">
            <div className="text-center sm:w-40 sm:shrink-0">
              <p dir="rtl" className="font-quran text-7xl leading-snug text-[#071A16]">
                {letter.isolated}
              </p>
              <p dir="rtl" className="mt-1 font-quran text-xl text-[#071A16]/70">
                {letter.nameArabic}
              </p>
            </div>
            <div className="mt-6 flex-1 sm:mt-0">
              <h3 className="font-display text-2xl font-bold">
                {letter.name}
                <span className="tool-muted ml-3 text-base font-medium">Letter {selected + 1} of 28</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#071A16]/75">{letter.sound}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="tool-pill-gold">{letter.sun ? 'Sun letter' : 'Moon letter'}</span>
                <span className="tool-pill-gold">
                  {letter.joinsNext ? 'Joins to the next letter' : 'Does not join to the next letter'}
                </span>
              </div>
              <p className="tool-muted mt-4 text-xs leading-relaxed">
                {letter.sun
                  ? 'Sun letters: when "al-" (the) comes before a sun letter, the "l" sound blends into the letter.'
                  : 'Moon letters: when "al-" (the) comes before a moon letter, the "l" sound is pronounced clearly.'}
                {!letter.joinsNext &&
                  ' This letter never joins to the letter after it — the next letter starts a new shape.'}
              </p>
              <button
                type="button"
                onClick={() => toggleLearned(letter.isolated)}
                aria-pressed={learned.has(letter.isolated)}
                className={`mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
                  learned.has(letter.isolated)
                    ? 'bg-[#0E745E] text-white'
                    : 'border-2 border-[#0E745E] text-[#0E745E] hover:bg-[#0E745E]/5'
                }`}
              >
                <Check size={16} aria-hidden="true" />
                {learned.has(letter.isolated) ? 'Learned — tap to unmark' : 'Mark as learned'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Harakaat */}
      <section className="mt-14">
        <span className="tool-eyebrow">Step 2 — The Vowel Marks</span>
        <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">Harakaat — How Letters Sound</h2>
        <p className="tool-muted mt-2 max-w-2xl text-sm leading-relaxed">
          Small marks above or below a letter tell you which short vowel to say. Learn these six and you can
          sound out almost any word.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HARAKAAT.map((h) => (
            <div key={h.name} className="tool-card p-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-xl font-bold">{h.name}</span>
                <span dir="rtl" className="font-quran text-3xl text-[#071A16]">
                  {h.example}
                </span>
              </div>
              <p dir="rtl" className="mt-1 text-sm text-[#071A16]/60">
                {h.arabic}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#071A16]/75">{h.sound}</p>
              <p className="mt-2 text-sm">
                <span className="font-bold">{h.example}</span> is read{' '}
                <span className="font-bold tool-emerald-text">“{h.exampleTransliteration}”</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* First words */}
      <section className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="tool-eyebrow">Step 3 — Reading Practice</span>
            <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">Your First Words</h2>
            <p className="tool-muted mt-2 max-w-2xl text-sm leading-relaxed">
              Try to read each word first, then tap it to check the reading and the meaning.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAnswers((v) => !v)}
            className="tool-chip"
            aria-pressed={showAnswers}
          >
            {showAnswers ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
            {showAnswers ? 'Hide all answers' : 'Show all answers'}
          </button>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FIRST_WORDS.map((w, i) => {
            const revealed = showAnswers || revealedWords.has(i);
            return (
              <button
                key={w.arabic}
                type="button"
                onClick={() => toggleWord(i)}
                aria-pressed={revealed}
                className="tool-card p-6 text-center"
              >
                <span dir="rtl" className="block font-quran text-4xl leading-relaxed text-[#071A16]">
                  {w.arabic}
                </span>
                {revealed ? (
                  <>
                    <span className="mt-2 block text-base font-bold tool-emerald-text">{w.transliteration}</span>
                    <span className="tool-muted mt-0.5 block text-sm">{w.meaning}</span>
                  </>
                ) : (
                  <span className="mt-2 block text-sm font-bold tool-muted">Tap to check</span>
                )}
              </button>
            );
          })}
        </div>
        <div className="tool-panel mt-8 flex items-start gap-4 p-6">
          <span className="tool-icon-tile shrink-0">
            <BookOpen size={22} />
          </span>
          <p className="text-sm leading-relaxed text-[#071A16]/75">
            <span className="font-bold text-[#071A16]">Keep going:</span> once you can read these words, open
            the Quran reader and try Surah Al-Fatiha — the shortest surah to start reading, with the
            translation beside it. The Tajweed Lab below explains how the letters change when they meet.
          </p>
        </div>
      </section>
    </ToolLayout>
  );
}

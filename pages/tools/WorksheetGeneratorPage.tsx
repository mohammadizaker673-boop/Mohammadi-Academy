import { useMemo, useState } from 'react';
import { BookOpen, PencilLine, Printer, RefreshCw, Search } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { ARABIC_LETTERS, FIRST_WORDS, HARAKAAT } from '../../data/arabicLetters';

/**
 * Base transliteration of each letter's sound (the consonant before the
 * vowel). Standard transliteration — e.g. ب = b, so بَ = ba, بُ = bu,
 * بِ = bi, بْ = b, بَّ = bba, بً = ban.
 */
const LETTER_BASE: Record<string, string> = {
  'ا': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh',
  'د': 'd', 'ذ': 'dh', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's',
  'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': "'", 'غ': 'gh', 'ف': 'f', 'ق': 'q',
  'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'و': 'w', 'ي': 'y',
};

const VOWEL_MARKS = ['َ', 'ُ', 'ِ', 'ْ', 'ّ', 'ً'];
const VOWEL_SUFFIX = ['a', 'u', 'i', '', 'a', 'an'];

function harakahSound(letter: string, index: number): string {
  const base = LETTER_BASE[letter] ?? '';
  if (index === 4) return base + base + 'a';
  return base + VOWEL_SUFFIX[index];
}

type SheetType = 'trace' | 'find' | 'harakah' | 'words';
type TraceSet = 'all' | 'sun' | 'moon' | 'nonjoining';

const SHEET_TABS: { value: SheetType; label: string }[] = [
  { value: 'trace', label: 'Trace the letters' },
  { value: 'find', label: 'Find the letter' },
  { value: 'harakah', label: 'Say it with harakaat' },
  { value: 'words', label: 'Read the words' },
];

const TRACE_SETS: { value: TraceSet; label: string }[] = [
  { value: 'all', label: 'All 28 letters' },
  { value: 'sun', label: 'Sun letters' },
  { value: 'moon', label: 'Moon letters' },
  { value: 'nonjoining', label: 'Letters that don’t join' },
];

function shuffled<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export default function WorksheetGeneratorPage() {
  const [sheet, setSheet] = useState<SheetType>('trace');
  const [traceSet, setTraceSet] = useState<TraceSet>('all');
  const [findTarget, setFindTarget] = useState('ب');
  const [seed, setSeed] = useState(0);
  const [harakahLetter, setHarakahLetter] = useState('ب');

  const traceLetters = useMemo(() => {
    if (traceSet === 'sun') return ARABIC_LETTERS.filter((l) => l.sun);
    if (traceSet === 'moon') return ARABIC_LETTERS.filter((l) => !l.sun);
    if (traceSet === 'nonjoining') return ARABIC_LETTERS.filter((l) => !l.joinsNext);
    return ARABIC_LETTERS;
  }, [traceSet]);

  const findGrid = useMemo(() => {
    const others = ARABIC_LETTERS.map((l) => l.isolated).filter((c) => c !== findTarget);
    const cells: string[] = Array.from({ length: 8 }, () => findTarget);
    for (let i = 0; i < 22; i += 1) {
      cells.push(others[Math.floor(Math.random() * others.length)]);
    }
    return shuffled(cells);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [findTarget, seed]);

  const targetLetter = ARABIC_LETTERS.find((l) => l.isolated === findTarget);
  const harakahLetterData = ARABIC_LETTERS.find((l) => l.isolated === harakahLetter);

  const sheetTitle =
    sheet === 'trace'
      ? 'Trace the Letters'
      : sheet === 'find'
        ? `Find the Letter ${targetLetter?.name ?? ''}`
        : sheet === 'harakah'
          ? `Say It with Harakaat — ${harakahLetterData?.name ?? ''}`
          : 'Read the Words';

  return (
    <ToolLayout
      title="Worksheet Generator"
      description="Make free printable Arabic practice sheets — trace the letters, find the letter, practise the harakaat, and read your first words. Made on your device, print or save as PDF, no sign-up."
      path="/tools/worksheets"
      eyebrow="Free Tool — Worksheet Generator"
      intro="Pick a sheet, print it, and practise with a pencil. Everything is made on your device — nothing is uploaded, and nothing costs anything."
      currentSlug="worksheets"
    >
      {/* Print only the sheet itself — hide the nav, hero, buttons and footer. */}
      <style>{`@media print { body * { visibility: hidden !important; } .worksheet-sheet, .worksheet-sheet * { visibility: visible !important; } .worksheet-sheet { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; margin: 0 !important; box-shadow: none !important; } }`}</style>

      {/* Sheet picker */}
      <div className="no-print tool-panel p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.15em] tool-emerald-text">Choose a sheet</p>
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Worksheet type">
          {SHEET_TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setSheet(t.value)}
              aria-pressed={sheet === t.value}
              className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                sheet === t.value ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {sheet === 'trace' && (
          <div className="mt-4">
            <p className="text-sm font-bold">Which letters?</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Letter set">
              {TRACE_SETS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTraceSet(t.value)}
                  aria-pressed={traceSet === t.value}
                  className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                    traceSet === t.value ? 'bg-[#0E745E] text-white' : 'border border-[var(--border-muted)] bg-white hover:border-[#0E745E]/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {sheet === 'find' && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm font-semibold">
              Find the letter
              <select
                value={findTarget}
                onChange={(e) => setFindTarget(e.target.value)}
                className="rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 font-quran text-lg font-bold outline-none focus:border-[#0E745E]"
              >
                {ARABIC_LETTERS.map((l) => (
                  <option key={l.isolated} value={l.isolated}>
                    {l.isolated} — {l.name}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="tool-chip">
              <RefreshCw className="h-4 w-4" aria-hidden="true" /> New sheet
            </button>
          </div>
        )}

        {sheet === 'harakah' && (
          <div className="mt-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              Practise with the letter
              <select
                value={harakahLetter}
                onChange={(e) => setHarakahLetter(e.target.value)}
                className="rounded-full border border-[var(--border-muted)] bg-white px-3 py-2 font-quran text-lg font-bold outline-none focus:border-[#0E745E]"
              >
                {ARABIC_LETTERS.map((l) => (
                  <option key={l.isolated} value={l.isolated}>
                    {l.isolated} — {l.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        <button
          type="button"
          onClick={() => window.print()}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
        >
          <Printer size={18} aria-hidden="true" /> Print this sheet
        </button>
        <p className="tool-muted mt-3 text-sm">
          In the print window, choose “Save as PDF” if you want a PDF instead of paper.
        </p>
      </div>

      {/* The sheet */}
      <div className="worksheet-sheet mt-8 rounded-3xl border border-[#071A16] bg-white p-6 text-[#071A16] sm:p-10">
        <div className="flex items-start justify-between gap-4 border-b-2 border-[#071A16] pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#0E745E]">Mohammadi Academy — Free Islamic Tools</p>
            <h2 className="font-display mt-2 text-2xl font-bold sm:text-3xl">{sheetTitle}</h2>
          </div>
          <p className="shrink-0 text-right text-sm leading-relaxed">
            Name: ____________________
            <br />
            Date: ____________________
          </p>
        </div>

        {sheet === 'trace' && (
          <>
            <p className="mt-4 text-sm font-semibold">
              Trace over the grey letter, then write it yourself in the boxes. Say its name as you write it.
            </p>
            <div className="mt-6 space-y-4">
              {traceLetters.map((l) => (
                <div key={l.isolated} className="flex items-center gap-4" style={{ breakInside: 'avoid' }}>
                  <span className="font-quran w-16 shrink-0 text-center text-6xl leading-none" style={{ color: 'rgba(7,26,22,0.22)' }}>
                    {l.isolated}
                  </span>
                  <span className="w-28 shrink-0">
                    <span className="block text-sm font-bold">{l.name}</span>
                    <span className="block text-xs">{l.sound}</span>
                  </span>
                  <span className="flex flex-1 gap-2">
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="h-14 flex-1 rounded-lg border-2 border-[#071A16]/25 sm:h-16" />
                    ))}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {sheet === 'find' && (
          <>
            <p className="mt-4 text-sm font-semibold">
              Circle every <span className="font-quran text-xl font-bold">{findTarget}</span> ({targetLetter?.name}) you
              can find in the box below.
            </p>
            <div className="mt-6 grid grid-cols-5 gap-2 sm:grid-cols-6">
              {findGrid.map((c, i) => (
                <span
                  key={i}
                  className="font-quran flex h-16 items-center justify-center rounded-xl border-2 border-[#071A16]/25 text-4xl sm:h-20"
                >
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm font-bold">How many did you find? ______</p>
          </>
        )}

        {sheet === 'harakah' && (
          <>
            <p className="mt-4 text-sm font-semibold">
              Each mark changes how the letter sounds. Write the sound of each one on the line — then check the
              answers at the bottom.
            </p>
            <div className="mt-6 space-y-5">
              {HARAKAAT.map((h, i) => (
                <div key={h.name} className="flex items-center gap-4" style={{ breakInside: 'avoid' }}>
                  <span className="font-quran w-16 shrink-0 text-center text-5xl leading-none">
                    {harakahLetter}
                    {VOWEL_MARKS[i]}
                  </span>
                  <span className="w-32 shrink-0">
                    <span className="block text-sm font-bold">{h.name}</span>
                    <span className="block text-xs">{h.sound}</span>
                  </span>
                  <span className="h-8 flex-1 border-b-2 border-[#071A16]/30" />
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-[#071A16]/20 pt-4 text-sm">
              <span className="font-bold">Answers:</span>{' '}
              {HARAKAAT.map((h, i) => `${h.name} — ${harakahSound(harakahLetter, i)}`).join(' · ')}
            </p>
          </>
        )}

        {sheet === 'words' && (
          <>
            <p className="mt-4 text-sm font-semibold">
              Read each word out loud. Tick the box when you can read it — then check the meanings below.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {FIRST_WORDS.map((w) => (
                <div key={w.arabic} className="flex items-center gap-4 rounded-2xl border-2 border-[#071A16]/25 p-4" style={{ breakInside: 'avoid' }}>
                  <span className="h-6 w-6 shrink-0 rounded-md border-2 border-[#071A16]" />
                  <span dir="rtl" className="font-quran flex-1 text-right text-4xl leading-snug">
                    {w.arabic}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-[#071A16]/20 pt-4 text-sm leading-relaxed">
              <span className="font-bold">Meanings:</span>{' '}
              {FIRST_WORDS.map((w) => `${w.arabic} — ${w.transliteration}, ${w.meaning}`).join(' · ')}
            </p>
          </>
        )}

        <p className="mt-8 border-t-2 border-[#071A16] pt-3 text-center text-xs font-bold uppercase tracking-[0.15em]">
          Mohammadi Academy · mohammadiacademy.org · Free for everyone
        </p>
      </div>

      <div className="no-print mt-8 grid gap-3 sm:grid-cols-3">
        <div className="tool-card p-5">
          <PencilLine size={20} className="tool-emerald-text" aria-hidden="true" />
          <p className="mt-2 font-bold">Trace the letters</p>
          <p className="tool-muted mt-1 text-sm">All 28 letters, or just the sun, moon, or non-joining sets — trace, then write.</p>
        </div>
        <div className="tool-card p-5">
          <Search size={20} className="tool-emerald-text" aria-hidden="true" />
          <p className="mt-2 font-bold">Find the letter</p>
          <p className="tool-muted mt-1 text-sm">Circle the letter you are learning, hidden among the others. A fresh sheet every time.</p>
        </div>
        <div className="tool-card p-5">
          <BookOpen size={20} className="tool-emerald-text" aria-hidden="true" />
          <p className="mt-2 font-bold">Harakaat & first words</p>
          <p className="tool-muted mt-1 text-sm">Practise the six vowel marks and read eight everyday words, with the answers to check.</p>
        </div>
      </div>

      <p className="tool-muted mt-8 text-center text-xs leading-relaxed">
        Sheets are made on your device — nothing is uploaded or saved. The letters use the same Amiri Quran
        font as the rest of the site.
      </p>
    </ToolLayout>
  );
}

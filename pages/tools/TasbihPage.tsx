import { useEffect, useMemo, useState } from 'react';
import { Hand, RotateCcw, Sparkles } from 'lucide-react';
import ToolLayout from './ToolLayout';

interface Dhikr {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
}

const DHIKR: Dhikr[] = [
  { id: 'subhanallah', arabic: 'سُبْحَانَ اللهِ', transliteration: 'SubhanAllah', meaning: 'Glory be to Allah' },
  { id: 'alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', transliteration: 'Alhamdulillah', meaning: 'All praise is for Allah' },
  { id: 'allahu-akbar', arabic: 'اللهُ أَكْبَرُ', transliteration: 'Allahu Akbar', meaning: 'Allah is the Greatest' },
  { id: 'la-ilaha-illallah', arabic: 'لَا إِلَهَ إِلَّا اللهُ', transliteration: 'La ilaha illallah', meaning: 'There is no god but Allah' },
  { id: 'astaghfirullah', arabic: 'أَسْتَغْفِرُ اللهَ', transliteration: 'Astaghfirullah', meaning: 'I seek forgiveness from Allah' },
  { id: 'subhanallahi-wa-bihamdihi', arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ', transliteration: 'SubhanAllahi wa bihamdihi', meaning: 'Glory be to Allah, and praise be to Him' },
  { id: 'la-hawla', arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ', transliteration: 'La hawla wa la quwwata illa billah', meaning: 'There is no power and no strength except with Allah' },
];

const TARGETS = [33, 100, 500];
const STORAGE_KEY = 'ma-tasbih-counts-v1';

type Counts = Record<string, number>;

function loadCounts(): Counts {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Counts;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export default function TasbihPage() {
  const [selected, setSelected] = useState(DHIKR[0].id);
  const [counts, setCounts] = useState<Counts>({});
  const [target, setTarget] = useState(33);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    setCounts(loadCounts());
  }, []);

  const dhikr = DHIKR.find((d) => d.id === selected) ?? DHIKR[0];
  const count = counts[selected] ?? 0;
  const total = useMemo(() => Object.values(counts).reduce((a, b) => a + b, 0), [counts]);
  const cycles = Math.floor(count / target);
  const progress = target > 0 ? Math.min(1, (count % target) / target) : 0;
  const inRound = count % target === 0 && count > 0 ? target : count % target;

  const save = (next: Counts) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — counts still work in memory */
    }
  };

  const tap = () => {
    const nextCount = count + 1;
    setCounts((prev) => {
      const next = { ...prev, [selected]: nextCount };
      save(next);
      return next;
    });
    // Subtle haptic tap; a stronger buzz + gold pulse when a round ends.
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(nextCount % target === 0 ? 60 : 12);
      }
    } catch {
      /* vibration not supported — the counter still works */
    }
    if (nextCount % target === 0) setPulse((p) => p + 1);
  };

  const resetCurrent = () => {
    setCounts((prev) => {
      const next = { ...prev, [selected]: 0 };
      save(next);
      return next;
    });
  };

  const radius = 104;
  const circumference = 2 * Math.PI * radius;

  return (
    <ToolLayout
      title="Tasbih Counter"
      description="Free online tasbih counter for daily dhikr: SubhanAllah, Alhamdulillah, Allahu Akbar and more, with target counts of 33, 100 or 500. Your counts are saved on your device."
      path="/tools/tasbih-counter"
      eyebrow="Free Tool — Tasbih Counter"
      intro="A simple dhikr counter for your daily remembrance. Tap the circle and your count is saved on this device."
      currentSlug="tasbih-counter"
    >
      <div className="grid gap-6 md:grid-cols-5">
        {/* Counter */}
        <div className="tool-panel p-6 text-center md:col-span-3">
          <p className="tool-eyebrow">Currently counting</p>
          <p dir="rtl" className="mt-4 font-quran text-4xl leading-relaxed text-[#071A16] md:text-5xl">
            {dhikr.arabic}
          </p>
          <p className="mt-2 text-lg font-semibold text-[#071A16]">{dhikr.transliteration}</p>
          <p className="text-sm tool-muted">{dhikr.meaning}</p>

          <button
            key={pulse}
            type="button"
            onClick={tap}
            aria-label={`Count one ${dhikr.transliteration}`}
            className={`tasbih-btn relative mx-auto mt-8 flex h-64 w-64 cursor-pointer items-center justify-center rounded-full ${
              pulse > 0 ? 'tool-pulse' : ''
            }`}
          >
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 256 256" aria-hidden="true">
              <circle cx="128" cy="128" r={radius} fill="none" stroke="#C89B3C" strokeOpacity="0.25" strokeWidth="8" />
              <circle
                cx="128"
                cy="128"
                r={radius}
                fill="none"
                stroke="#C89B3C"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)}
              />
            </svg>
            <span className="relative text-center">
              <span className="tool-num block text-6xl font-bold">{inRound}</span>
              <span className="mt-1 block text-sm text-[#FAF8F3]/70">
                of {target} · {cycles} {cycles === 1 ? 'round' : 'rounds'} done
              </span>
            </span>
          </button>

          <p className="mt-6 flex items-center justify-center gap-2 text-sm tool-muted">
            <Hand className="h-4 w-4 tool-emerald-text" aria-hidden="true" />
            Tap the circle to count
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="text-sm font-medium tool-muted">Target:</span>
            {TARGETS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTarget(t)}
                aria-pressed={target === t}
                className={`tool-chip ${target === t ? 'active' : ''}`}
              >
                {t}
              </button>
            ))}
            <button
              type="button"
              onClick={resetCurrent}
              className="tool-chip"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Reset this dhikr
            </button>
          </div>
        </div>

        {/* Phrase picker + totals */}
        <div className="md:col-span-2">
          <div className="tool-panel p-5">
            <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.15em] tool-emerald-text">
              <Sparkles className="h-4 w-4" aria-hidden="true" /> Dhikr phrases
            </p>
            <div className="mt-4 space-y-2">
              {DHIKR.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelected(d.id)}
                  aria-pressed={selected === d.id}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                    selected === d.id
                      ? 'border-[var(--tool-gold)] bg-[rgba(200,155,60,0.08)] shadow-sm'
                      : 'border-[var(--border-muted)] hover:border-[#0E745E]/50'
                  }`}
                >
                  <span>
                    <span dir="rtl" className="block font-quran text-xl leading-relaxed text-[#071A16]">
                      {d.arabic}
                    </span>
                    <span className="block text-sm font-medium text-[#071A16]">{d.transliteration}</span>
                  </span>
                  <span className="tool-num shrink-0 rounded-full tool-soft-bg px-3 py-1 text-sm font-bold">
                    {counts[d.id] ?? 0}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-5 border-t border-[var(--border-muted)] pt-4 text-sm tool-muted">
              Total dhikr counted on this device: <span className="font-bold text-[#071A16]">{total}</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed tool-soft">
              Counts are stored only in your browser (localStorage) — nothing is sent to a server. Clearing your
              browser data will reset them.
            </p>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}

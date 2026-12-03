import { useEffect, useMemo, useState } from 'react';
import { MoonStar } from 'lucide-react';
import ToolLayout from './ToolLayout';
import { formatHijri, gregorianFromHijri, hijriParts } from './hijriUtils';

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function remainingUntil(target: Date, now: Date): Remaining {
  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return { days, hours, minutes, seconds };
}

export default function RamadanCountdownPage() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);

  const { target, targetHijriYear, todayHijri, inRamadan } = useMemo(() => {
    const today = hijriParts(now);
    const thisYearStart = gregorianFromHijri(today.year, 9, 1);
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (today.month === 9) {
      // It is Ramadan right now — count to next year's Ramadan.
      return {
        target: gregorianFromHijri(today.year + 1, 9, 1),
        targetHijriYear: today.year + 1,
        todayHijri: today,
        inRamadan: true,
      };
    }
    if (thisYearStart.getTime() >= startOfToday.getTime()) {
      return {
        target: thisYearStart,
        targetHijriYear: today.year,
        todayHijri: today,
        inRamadan: false,
      };
    }
    return {
      target: gregorianFromHijri(today.year + 1, 9, 1),
      targetHijriYear: today.year + 1,
      todayHijri: today,
      inRamadan: false,
    };
  }, [now]);

  const remaining = remainingUntil(target, now);
  const expectedDate = target.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const cells: Array<{ value: number; label: string }> = [
    { value: remaining.days, label: 'Days' },
    { value: remaining.hours, label: 'Hours' },
    { value: remaining.minutes, label: 'Minutes' },
    { value: remaining.seconds, label: 'Seconds' },
  ];

  return (
    <ToolLayout
      title="Ramadan Countdown"
      description="How many days until Ramadan? A free live countdown to the next Ramadan, with the expected start date — calculated from the Hijri calendar."
      path="/tools/ramadan-countdown"
      eyebrow="Free Tool — Ramadan Countdown"
      intro="Counting down to the blessed month. The date below is the expected start from the Hijri calendar — the actual start is decided by moon sighting."
      currentSlug="ramadan-countdown"
    >
      <div className="tool-hero p-6 text-center md:p-10">
        <MoonStar className="tool-gold mx-auto h-10 w-10" aria-hidden="true" />
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-[#C89B3C]">
          {inRamadan ? 'Ramadan Mubarak — next Ramadan in' : 'Ramadan begins in'}
        </p>
        <div className="mx-auto mt-6 grid max-w-xl grid-cols-4 gap-3">
          {cells.map((c) => (
            <div key={c.label} className="tool-cell rounded-xl px-2 py-4">
              <p className="tool-num font-display text-3xl font-bold text-[#FAF8F3] md:text-5xl">{c.value}</p>
              <p className="mt-1 text-xs uppercase tracking-wider text-[#FAF8F3]/60 md:text-sm">{c.label}</p>
            </div>
          ))}
        </div>
        <div className="tool-gold-rule mt-7" />
        <p className="mt-5 text-lg font-semibold text-[#FAF8F3]">Expected start: {expectedDate}</p>
        <p className="text-sm text-[#FAF8F3]/70">1 Ramadan {targetHijriYear} AH</p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="tool-panel p-5">
          <p className="tool-label-emerald">Today</p>
          <p className="mt-2 text-lg font-semibold">{formatHijri(todayHijri)} AH</p>
          <p className="text-sm tool-muted">
            {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="tool-panel p-5">
          <p className="tool-label-emerald">Why “expected”?</p>
          <p className="mt-2 text-sm leading-relaxed tool-muted">
            The Islamic calendar is lunar. The start of Ramadan is confirmed by the sighting of the new moon, so
            the date shown here — from the Umm al-Qura calendar calculation — may move by a day. Always follow
            your local moon-sighting announcement.
          </p>
        </div>
      </div>

      <p className="font-display mx-auto mt-8 max-w-2xl text-center text-lg italic leading-relaxed tool-muted">
        “O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you
        may become righteous.” — Quran 2:183 (Sahih International)
      </p>
    </ToolLayout>
  );
}

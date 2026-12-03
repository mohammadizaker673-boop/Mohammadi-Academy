import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Clock, Loader2, MapPin, Moon, RefreshCw, Sunrise, Sun, Sunset } from 'lucide-react';
import ToolLayout from './ToolLayout';

/**
 * /tools/prayer-times — daily prayer times for any city, from the free
 * AlAdhan API (no key). Times are never faked: if the API cannot be
 * reached, the page says so plainly and offers a retry.
 */

interface Timings {
  Fajr: string;
  Sunrise: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

interface TimingsResult {
  timings: Timings;
  hijri: string;
  gregorian: string;
  locationLabel: string;
}

const METHODS = [
  { id: 5, name: 'Egyptian General Authority (default)' },
  { id: 2, name: 'ISNA — North America' },
  { id: 3, name: 'Muslim World League' },
  { id: 1, name: 'University of Islamic Sciences, Karachi' },
  { id: 4, name: 'Umm al-Qura University, Makkah' },
];

const PRAYERS: { key: keyof Timings; label: string; icon: React.ReactNode }[] = [
  { key: 'Fajr', label: 'Fajr', icon: <Moon size={22} /> },
  { key: 'Sunrise', label: 'Sunrise', icon: <Sunrise size={22} /> },
  { key: 'Dhuhr', label: 'Dhuhr', icon: <Sun size={22} /> },
  { key: 'Asr', label: 'Asr', icon: <Sun size={22} /> },
  { key: 'Maghrib', label: 'Maghrib', icon: <Sunset size={22} /> },
  { key: 'Isha', label: 'Isha', icon: <Moon size={22} /> },
];

/** "05:07" -> "5:07 AM". AlAdhan returns 24-hour times. */
function to12h(t: string): string {
  const [h, m] = t.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return t;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

function minutesOf(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

const PrayerTimesPage: React.FC = () => {
  const [city, setCity] = useState(() => localStorage.getItem('ma_tools_city') || 'Kabul');
  const [country, setCountry] = useState(() => localStorage.getItem('ma_tools_country') || 'Afghanistan');
  const [method, setMethod] = useState(5);
  const [result, setResult] = useState<TimingsResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchByCity = useCallback(async (c: string, co: string, m: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(c)}&country=${encodeURIComponent(co)}&method=${m}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Prayer-times service returned ${res.status}`);
      const json = await res.json();
      if (json.code !== 200 || !json.data?.timings) throw new Error('Prayer-times service returned an unexpected response.');
      const t = json.data.timings as Record<string, string>;
      const clean = (v: string) => v.split(' ')[0];
      setResult({
        timings: {
          Fajr: clean(t.Fajr),
          Sunrise: clean(t.Sunrise),
          Dhuhr: clean(t.Dhuhr),
          Asr: clean(t.Asr),
          Maghrib: clean(t.Maghrib),
          Isha: clean(t.Isha),
        },
        hijri: `${json.data.date.hijri.day} ${json.data.date.hijri.month.en} ${json.data.date.hijri.year} AH`,
        gregorian: json.data.date.readable,
        locationLabel: `${c}, ${co}`,
      });
      localStorage.setItem('ma_tools_city', c);
      localStorage.setItem('ma_tools_country', co);
    } catch (e) {
      setResult(null);
      setError(
        e instanceof Error
          ? `Could not load prayer times: ${e.message}. Please check your connection and try again — no times are shown because they would be guesses.`
          : 'Could not load prayer times. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchByCoords = useCallback(async (lat: number, lon: number, m: number) => {
    setLoading(true);
    setError(null);
    try {
      const today = new Date();
      const dd = `${String(today.getDate()).padStart(2, '0')}-${String(today.getMonth() + 1).padStart(2, '0')}-${today.getFullYear()}`;
      const url = `https://api.aladhan.com/v1/timings/${dd}?latitude=${lat}&longitude=${lon}&method=${m}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`Prayer-times service returned ${res.status}`);
      const json = await res.json();
      if (json.code !== 200 || !json.data?.timings) throw new Error('Prayer-times service returned an unexpected response.');
      const t = json.data.timings as Record<string, string>;
      const clean = (v: string) => v.split(' ')[0];
      setResult({
        timings: {
          Fajr: clean(t.Fajr),
          Sunrise: clean(t.Sunrise),
          Dhuhr: clean(t.Dhuhr),
          Asr: clean(t.Asr),
          Maghrib: clean(t.Maghrib),
          Isha: clean(t.Isha),
        },
        hijri: `${json.data.date.hijri.day} ${json.data.date.hijri.month.en} ${json.data.date.hijri.year} AH`,
        gregorian: json.data.date.readable,
        locationLabel: `Your location (${lat.toFixed(2)}, ${lon.toFixed(2)})`,
      });
    } catch (e) {
      setResult(null);
      setError(
        e instanceof Error
          ? `Could not load prayer times: ${e.message}. Please check your connection and try again — no times are shown because they would be guesses.`
          : 'Could not load prayer times. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load the saved (or default) city on first visit.
  useEffect(() => {
    fetchByCity(city, country, method);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nextPrayer = useMemo(() => {
    if (!result) return null;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    for (const p of PRAYERS) {
      if (p.key === 'Sunrise') continue;
      if (minutesOf(result.timings[p.key]) > nowMin) return p;
    }
    return null; // all of today's prayers have passed
  }, [result]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Your browser does not support location. Please type your city instead.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        fetchByCoords(pos.coords.latitude, pos.coords.longitude, method);
      },
      () => {
        setLocating(false);
        setError('Could not get your location. Please allow location access or type your city instead.');
      },
      { timeout: 10000 }
    );
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!city.trim() || !country.trim()) {
      setError('Please enter both a city and a country.');
      return;
    }
    fetchByCity(city.trim(), country.trim(), method);
  };

  const methodName = METHODS.find((m) => m.id === method)?.name ?? '';

  return (
    <ToolLayout
      title="Prayer Times"
      description="Free daily prayer times for any city — Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha, with the Hijri date. No sign-up, no payment."
      path="/tools/prayer-times"
      eyebrow="Free Tool — Prayer Times"
      intro="Accurate prayer times for any city in the world, with the Hijri date. Times come from the AlAdhan prayer-times service — change the calculation method to match your local masjid."
      currentSlug="prayer-times"
    >
      {/* Search */}
      <form
        onSubmit={onSubmit}
        className="mx-auto max-w-3xl rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
              City
            </span>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Kabul"
              className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
            />
          </label>
          <label className="block">
            <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
              Country
            </span>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g. Afghanistan"
              className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
            />
          </label>
        </div>
        <label className="mt-4 block">
          <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
            Calculation method
          </span>
          <select
            value={method}
            onChange={(e) => setMethod(Number(e.target.value))}
            className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
          >
            {METHODS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={loading} className="btn-emerald disabled:opacity-60">
            {loading ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Loading…
              </>
            ) : (
              <>
                <Clock size={15} /> Get Prayer Times
              </>
            )}
          </button>
          <button
            type="button"
            onClick={useMyLocation}
            disabled={loading || locating}
            className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-accent-500 disabled:opacity-60"
          >
            {locating ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Locating…
              </>
            ) : (
              <>
                <MapPin size={15} /> Use My Location
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Prayer times could not be loaded</p>
            <p className="mt-1 leading-relaxed">{error}</p>
            <button
              type="button"
              onClick={() => fetchByCity(city, country, method)}
              className="mt-3 inline-flex items-center gap-1.5 font-bold text-red-900 underline"
            >
              <RefreshCw size={14} /> Try again
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {result && !error && (
        <div className="mx-auto mt-8 max-w-3xl">
          <div className="text-center">
            <p className="flex items-center justify-center gap-2 text-sm font-bold text-[#071A16]/70">
              <MapPin size={16} className="text-primary-600" />
              {result.locationLabel}
            </p>
            <p className="mt-1 text-sm text-[#071A16]/60">
              {result.gregorian} · {result.hijri}
            </p>
            {nextPrayer && (
              <p className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-700">
                <Clock size={15} /> Next prayer: {nextPrayer.label} at{' '}
                {to12h(result.timings[nextPrayer.key])}
              </p>
            )}
            {!nextPrayer && (
              <p className="mx-auto mt-3 inline-flex items-center gap-2 rounded-full bg-primary-50 px-4 py-2 text-sm font-bold text-primary-700">
                <Clock size={15} /> All of today’s prayers have passed — Fajr is next, tomorrow.
              </p>
            )}
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {PRAYERS.map((p) => (
              <div
                key={p.key}
                className={`rounded-2xl border p-5 text-center shadow-sm ${
                  nextPrayer?.key === p.key
                    ? 'border-accent-500 bg-accent-50'
                    : 'border-[#E5E7EB] bg-white'
                }`}
              >
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                  {p.icon}
                </span>
                <p className="mt-3 text-sm font-bold">{p.label}</p>
                <p className="font-display mt-1 text-2xl font-bold">
                  {to12h(result.timings[p.key])}
                </p>
                <p className="mt-0.5 text-xs text-[#071A16]/50">
                  {result.timings[p.key]} (24h)
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 text-center text-xs leading-relaxed text-[#071A16]/50">
            Calculation method: {methodName}. Times are for today only and come
            from the AlAdhan prayer-times service. If your local masjid uses a
            different method or adds minutes for caution (ihtiyat), follow your
            masjid’s timetable.
          </p>
        </div>
      )}
    </ToolLayout>
  );
};

export default PrayerTimesPage;

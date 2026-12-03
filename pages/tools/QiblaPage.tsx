import React, { useMemo, useState } from 'react';
import { Compass as CompassIcon, LocateFixed, MapPin, Navigation } from 'lucide-react';
import ToolLayout from './ToolLayout';

/**
 * /tools/qibla — Qibla direction from any location, computed entirely
 * in the browser (great-circle bearing to the Kaaba). No API, no data
 * leaves the device.
 */

const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

function toRad(d: number): number {
  return (d * Math.PI) / 180;
}
function toDeg(r: number): number {
  return (r * 180) / Math.PI;
}

/** Initial great-circle bearing from (lat, lon) to the Kaaba, 0–360°. */
function qiblaBearing(lat: number, lon: number): number {
  const la = toRad(lat);
  const lo = toRad(lon);
  const kLat = toRad(KAABA_LAT);
  const kLon = toRad(KAABA_LON);
  const dLon = kLon - lo;
  const y = Math.sin(dLon);
  const x = Math.cos(la) * Math.tan(kLat) - Math.sin(la) * Math.cos(dLon);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Great-circle distance to the Kaaba in km (haversine). */
function qiblaDistanceKm(lat: number, lon: number): number {
  const R = 6371;
  const dLat = toRad(KAABA_LAT - lat);
  const dLon = toRad(KAABA_LON - lon);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat)) * Math.cos(toRad(KAABA_LAT)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.asin(Math.sqrt(a));
}

const COMPASS_POINTS = [
  'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
  'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW',
];

function compassPoint(bearing: number): string {
  return COMPASS_POINTS[Math.round(bearing / 22.5) % 16];
}

const QUICK_CITIES: { name: string; country: string; lat: number; lon: number }[] = [
  { name: 'Kabul', country: 'Afghanistan', lat: 34.5553, lon: 69.2075 },
  { name: 'London', country: 'United Kingdom', lat: 51.5074, lon: -0.1278 },
  { name: 'New York', country: 'USA', lat: 40.7128, lon: -74.006 },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lon: -79.3832 },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708 },
  { name: 'Istanbul', country: Türkiye, lat: 41.0082, lon: 28.9784 },
  { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lon: 101.6869 },
  { name: 'Sydney', country: 'Australia', lat: -33.8688, lon: 151.2093 },
];

const QiblaPage: React.FC = () => {
  const [lat, setLat] = useState('34.5553');
  const [lon, setLon] = useState('69.2075');
  const [place, setPlace] = useState('Kabul, Afghanistan');
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState({ lat: 34.5553, lon: 69.2075, place: 'Kabul, Afghanistan' });

  const result = useMemo(() => {
    const bearing = qiblaBearing(applied.lat, applied.lon);
    const distance = qiblaDistanceKm(applied.lat, applied.lon);
    return { bearing, distance, point: compassPoint(bearing) };
  }, [applied]);

  const applyCoords = (la: number, lo: number, label: string) => {
    if (Number.isNaN(la) || Number.isNaN(lo) || la < -90 || la > 90 || lo < -180 || lo > 180) {
      setError('Please enter a valid latitude (-90 to 90) and longitude (-180 to 180).');
      return;
    }
    setError(null);
    setApplied({ lat: la, lon: lo, place: label });
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyCoords(parseFloat(lat), parseFloat(lon), `${parseFloat(lat).toFixed(4)}, ${parseFloat(lon).toFixed(4)}`);
    setPlace(`${parseFloat(lat).toFixed(4)}, ${parseFloat(lon).toFixed(4)}`);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError('Your browser does not support location. Please enter your coordinates or pick a city below.');
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const la = pos.coords.latitude;
        const lo = pos.coords.longitude;
        setLat(String(la));
        setLon(String(lo));
        setPlace('Your location');
        applyCoords(la, lo, 'Your location');
      },
      () => {
        setLocating(false);
        setError('Could not get your location. Please allow location access, or enter your coordinates or pick a city below.');
      },
      { timeout: 10000 }
    );
  };

  const pickCity = (c: (typeof QUICK_CITIES)[number]) => {
    setLat(String(c.lat));
    setLon(String(c.lon));
    setPlace(`${c.name}, ${c.country}`);
    applyCoords(c.lat, c.lon, `${c.name}, ${c.country}`);
  };

  return (
    <ToolLayout
      title="Qibla Direction"
      description="Find the exact Qibla direction from your location or any city — compass bearing and distance to the Kaaba in Makkah. Free, no sign-up."
      path="/tools/qibla"
      eyebrow="Free Tool — Qibla Direction"
      intro="Face the Kaaba with confidence. Enter your location or pick a city — the direction is calculated in your browser using the great-circle bearing to Makkah."
      currentSlug="qibla"
    >
      <div className="mx-auto max-w-3xl">
        {/* Compass */}
        <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 text-center shadow-sm">
          <div className="relative mx-auto h-64 w-64 sm:h-72 sm:w-72">
            {/* Dial */}
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <circle cx="100" cy="100" r="96" fill="#FAF8F3" stroke="#E5E7EB" strokeWidth="1.5" />
              <circle cx="100" cy="100" r="78" fill="none" stroke="#E5E7EB" strokeWidth="1" strokeDasharray="3 4" />
              {/* Degree ticks */}
              {Array.from({ length: 72 }, (_, i) => {
                const a = (i * 5 * Math.PI) / 180;
                const major = i % 6 === 0;
                const r1 = major ? 88 : 92;
                const r2 = 96;
                return (
                  <line
                    key={i}
                    x1={100 + r1 * Math.sin(a)}
                    y1={100 - r1 * Math.cos(a)}
                    x2={100 + r2 * Math.sin(a)}
                    y2={100 - r2 * Math.cos(a)}
                    stroke={major ? '#0E745E' : '#C89B3C'}
                    strokeWidth={major ? 2 : 1}
                  />
                );
              })}
              {/* Cardinal labels */}
              <text x="100" y="22" textAnchor="middle" fontSize="13" fontWeight="800" fill="#0E745E">N</text>
              <text x="178" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#071A16">E</text>
              <text x="100" y="186" textAnchor="middle" fontSize="13" fontWeight="800" fill="#071A16">S</text>
              <text x="22" y="104" textAnchor="middle" fontSize="13" fontWeight="800" fill="#071A16">W</text>
              {/* Needle, rotated to the Qibla bearing */}
              <g transform={`rotate(${result.bearing} 100 100)`}>
                <polygon points="100,34 94,100 106,100" fill="#C89B3C" />
                <polygon points="100,166 94,100 106,100" fill="#0E745E" opacity="0.45" />
              </g>
              <circle cx="100" cy="100" r="7" fill="#0E745E" stroke="#fff" strokeWidth="2" />
              {/* Kaaba marker at the needle tip */}
              <g transform={`rotate(${result.bearing} 100 100)`}>
                <rect x="94" y="26" width="12" height="12" rx="2" fill="#071A16" />
              </g>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="mt-16 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#071A16]/40">
                Kaaba
              </span>
            </div>
          </div>

          <p className="font-display mt-6 text-4xl font-bold">
            {result.bearing.toFixed(1)}°
          </p>
          <p className="mt-1 text-sm font-bold text-primary-600">
            Face {result.point} ({result.bearing.toFixed(0)}° clockwise from North)
          </p>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm text-[#071A16]/60">
            <MapPin size={15} className="text-primary-600" />
            {applied.place} · {result.distance.toLocaleString(undefined, { maximumFractionDigits: 0 })} km from the Kaaba
          </p>
        </div>

        {/* Inputs */}
        <form
          onSubmit={onSubmit}
          className="mt-6 rounded-3xl border border-[#E5E7EB] bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
                Latitude
              </span>
              <input
                type="number"
                step="any"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
              />
            </label>
            <label className="block">
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
                Longitude
              </span>
              <input
                type="number"
                step="any"
                value={lon}
                onChange={(e) => setLon(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#E5E7EB] bg-[#FAF8F3] px-4 py-3 text-sm font-semibold outline-none focus:border-primary-500"
              />
            </label>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="submit" className="btn-emerald">
              <Navigation size={15} /> Find Qibla
            </button>
            <button
              type="button"
              onClick={useMyLocation}
              disabled={locating}
              className="inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-obsidian transition-colors hover:border-accent-500 disabled:opacity-60"
            >
              <LocateFixed size={15} /> {locating ? 'Locating…' : 'Use My Location'}
            </button>
          </div>
          {error && <p className="mt-4 text-sm font-semibold text-red-700">{error}</p>}
        </form>

        {/* Quick cities */}
        <div className="mt-6">
          <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#071A16]/60">
            Or pick a city
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {QUICK_CITIES.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => pickCity(c)}
                className={`rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                  applied.place === `${c.name}, ${c.country}`
                    ? 'border-primary-600 bg-primary-600 text-white'
                    : 'border-[#E5E7EB] bg-white hover:border-accent-500'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-[#071A16]/50">
          <CompassIcon size={14} className="mt-0.5 shrink-0" />
          The bearing is the great-circle (shortest-path) direction to the Kaaba
          (21.4225° N, 39.8262° E) in Makkah. It is calculated on your device —
          no location data is sent anywhere. A physical compass can be thrown off
          by nearby metal, so check it in the open air when you pray.
        </p>
      </div>
    </ToolLayout>
  );
};

export default QiblaPage;

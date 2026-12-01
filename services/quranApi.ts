/**
 * Quran API client — free AlQuran Cloud API (https://api.alquran.cloud/v1).
 * No key, no account, CORS-enabled. All Quran text and audio is fetched
 * at runtime from the browser; nothing is committed to the repo.
 *
 * IMPORTANT — Bismillah alignment: in the Uthmani Arabic edition the
 * Bismillah is merged into ayah 1 of every surah except 1 and 9
 * ("بِسۡمِ ... ٱلرَّحِیمِ <first ayah>"), while the translation,
 * transliteration and audio editions number ayah 1 as the real first
 * ayah. fetchSurahArabic() splits the Bismillah off ayah 1 so the Arabic
 * text lines up with the translation, transliteration and audio by
 * numberInSurah. Surah 1 keeps its Bismillah as ayah 1 (it IS ayah 1
 * there); surah 9 has no Bismillah at all.
 */

const API_BASE = 'https://api.alquran.cloud/v1';

export interface SurahMeta {
  number: number;
  /** Arabic name, e.g. "سُورَةُ البَقَرَةِ" */
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
}

export interface Ayah {
  /** Global ayah number across the whole Quran (1–6236). */
  number: number;
  numberInSurah: number;
  text: string;
  juz?: number;
  sajda?: boolean;
  audio?: string;
}

export interface SurahData extends SurahMeta {
  /** The Bismillah line, split off ayah 1 (null for surahs 1 and 9). */
  bismillah: string | null;
  ayahs: Ayah[];
}

export interface JuzStart {
  juz: number;
  surah: number;
  ayah: number;
}

/**
 * Where each of the 30 juz begins. Canonical Quranic division, verified
 * against GET /v1/juz/{n} on 2026-12-01 (first ayah of every juz).
 */
export const JUZ_STARTS: JuzStart[] = [
  { juz: 1, surah: 1, ayah: 1 },
  { juz: 2, surah: 2, ayah: 142 },
  { juz: 3, surah: 2, ayah: 253 },
  { juz: 4, surah: 3, ayah: 93 },
  { juz: 5, surah: 4, ayah: 24 },
  { juz: 6, surah: 4, ayah: 148 },
  { juz: 7, surah: 5, ayah: 82 },
  { juz: 8, surah: 6, ayah: 111 },
  { juz: 9, surah: 7, ayah: 88 },
  { juz: 10, surah: 8, ayah: 41 },
  { juz: 11, surah: 9, ayah: 93 },
  { juz: 12, surah: 11, ayah: 6 },
  { juz: 13, surah: 12, ayah: 53 },
  { juz: 14, surah: 15, ayah: 1 },
  { juz: 15, surah: 17, ayah: 1 },
  { juz: 16, surah: 18, ayah: 75 },
  { juz: 17, surah: 21, ayah: 1 },
  { juz: 18, surah: 23, ayah: 1 },
  { juz: 19, surah: 25, ayah: 21 },
  { juz: 20, surah: 27, ayah: 56 },
  { juz: 21, surah: 29, ayah: 46 },
  { juz: 22, surah: 33, ayah: 31 },
  { juz: 23, surah: 36, ayah: 28 },
  { juz: 24, surah: 39, ayah: 32 },
  { juz: 25, surah: 41, ayah: 47 },
  { juz: 26, surah: 46, ayah: 1 },
  { juz: 27, surah: 51, ayah: 31 },
  { juz: 28, surah: 58, ayah: 1 },
  { juz: 29, surah: 67, ayah: 1 },
  { juz: 30, surah: 78, ayah: 1 },
];

interface ApiAyah {
  number: number;
  text: string;
  numberInSurah: number;
  juz?: number;
  sajda?: boolean;
  audio?: string;
}

interface ApiSurahResponse {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  ayahs: ApiAyah[];
}

async function fetchJson<T>(path: string): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`);
  } catch {
    throw new Error('Could not reach the Quran service. Please check your connection and try again.');
  }
  if (!res.ok) {
    throw new Error(`The Quran service returned an error (${res.status}). Please try again.`);
  }
  const json = await res.json();
  if (!json || json.code !== 200 || json.data == null) {
    throw new Error('The Quran service returned an unexpected response. Please try again.');
  }
  return json.data as T;
}

/** Strip the BOM the API prepends and trailing whitespace/newlines. */
function cleanArabicText(text: string): string {
  return text.replace(/^\uFEFF/, '').trim();
}

/**
 * First word of the Bismillah in the Uthmani orthography this API returns
 * ("بِسۡمِ" — U+0628 U+0650 U+0633 U+06E1 U+0645 U+0650). Written with
 * escapes so the combining marks survive any editor intact.
 */
const BISMILLAH_FIRST_WORD = '\u0628\u0650\u0633\u06E1\u0645\u0650'; // بِسۡمِ

/**
 * Split the Bismillah (always exactly the first four words) off ayah 1
 * of a surah that carries it merged in. Returns the Bismillah line and
 * the remaining ayah text; when there is nothing to split, returns the
 * text unchanged with a null Bismillah.
 */
function splitBismillah(text: string): { bismillah: string | null; text: string } {
  const cleaned = cleanArabicText(text);
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length > 4 && tokens[0] === BISMILLAH_FIRST_WORD) {
    return { bismillah: tokens.slice(0, 4).join(' '), text: tokens.slice(4).join(' ') };
  }
  return { bismillah: null, text: cleaned };
}

function toSurahData(raw: ApiSurahResponse): SurahData {
  const { number, name, englishName, englishNameTranslation, revelationType, numberOfAyahs } = raw;
  let bismillah: string | null = null;
  const ayahs: Ayah[] = raw.ayahs.map((a, index) => {
    let text = cleanArabicText(a.text);
    // Surah 1 keeps its Bismillah as ayah 1; surah 9 has none; every
    // other surah carries it merged into ayah 1 — split it off so the
    // Arabic lines up with translation / transliteration / audio.
    if (index === 0 && number !== 1 && number !== 9) {
      const split = splitBismillah(text);
      if (split.bismillah) {
        bismillah = split.bismillah;
        text = split.text;
      }
    }
    return {
      number: a.number,
      numberInSurah: a.numberInSurah,
      text,
      juz: a.juz,
      sajda: a.sajda,
      audio: a.audio,
    };
  });
  return { number, name, englishName, englishNameTranslation, revelationType, numberOfAyahs, bismillah, ayahs };
}

// ─── Caches (per browser session — the Quran text never changes) ───
let listCache: Promise<SurahMeta[]> | null = null;
const surahCache = new Map<string, Promise<SurahData>>();
const audioCache = new Map<number, Promise<Map<number, string>>>();

/** All 114 surahs: number, names, meaning, revelation type, ayah count. */
export function fetchSurahList(): Promise<SurahMeta[]> {
  if (!listCache) {
    listCache = fetchJson<SurahMeta[]>('/surah').catch((err) => {
      listCache = null;
      throw err;
    });
  }
  return listCache;
}

/** One surah's Arabic (Uthmani) text, with the Bismillah split off. */
export function fetchSurahArabic(surahNumber: number): Promise<SurahData> {
  const key = `ar:${surahNumber}`;
  const cached = surahCache.get(key);
  if (cached) return cached;
  const p = fetchJson<ApiSurahResponse>(`/surah/${surahNumber}`).then(toSurahData);
  surahCache.set(key, p);
  return p;
}

/** One surah's Sahih International English translation, by ayah number. */
export async function fetchSurahTranslation(surahNumber: number): Promise<Map<number, string>> {
  const data = await fetchJson<ApiSurahResponse>(`/surah/${surahNumber}/en.sahih`);
  return new Map(data.ayahs.map((a) => [a.numberInSurah, a.text.trim()]));
}

/** One surah's transliteration, by ayah number. Fetched lazily, on demand. */
export async function fetchSurahTransliteration(surahNumber: number): Promise<Map<number, string>> {
  const data = await fetchJson<ApiSurahResponse>(`/surah/${surahNumber}/en.transliteration`);
  return new Map(data.ayahs.map((a) => [a.numberInSurah, a.text.trim()]));
}

/**
 * Per-ayah recitation audio (Mishary Rashid Alafasy), by ayah number.
 * URLs are plain MP3s on the Islamic Network CDN — no key needed.
 */
export function fetchSurahAudio(surahNumber: number): Promise<Map<number, string>> {
  const cached = audioCache.get(surahNumber);
  if (cached) return cached;
  const p = fetchJson<ApiSurahResponse>(`/surah/${surahNumber}/ar.alafasy`).then(
    (data) =>
      new Map(
        data.ayahs
          .filter((a) => typeof a.audio === 'string' && a.audio.length > 0)
          .map((a) => [a.numberInSurah, a.audio as string]),
      ),
  );
  audioCache.set(surahNumber, p);
  return p;
}

/**
 * Quran reader preferences + last-read position, kept in localStorage.
 * Nothing here leaves the visitor's browser — no account, no server.
 */

export interface QuranSettings {
  /** Arabic text size in px (24–48). */
  arabicFontSize: number;
  showTranslation: boolean;
  showTransliteration: boolean;
}

export const DEFAULT_QURAN_SETTINGS: QuranSettings = {
  arabicFontSize: 30,
  showTranslation: true,
  showTransliteration: false,
};

const SETTINGS_KEY = 'ma-quran-settings';
const LAST_READ_KEY = 'ma-quran-last-read';
const BOOKMARKS_KEY = 'ma-quran-bookmarks';
const HISTORY_KEY = 'ma-quran-history';
const MAX_BOOKMARKS = 100;
const MAX_HISTORY = 20;

/** One saved ayah — a bookmark can point at any ayah of any surah. */
export interface QuranBookmark {
  surah: number;
  ayah: number;
  /** Arabic surah name, e.g. "سُورَةُ البَقَرَةِ" */
  surahName: string;
  englishName: string;
  savedAt: number;
}

/** One surah visit, most recent first. */
export interface HistoryEntry {
  surah: number;
  /** Ayah the reader had reached in that surah (their saved position, or 1). */
  ayah: number;
  surahName: string;
  englishName: string;
  visitedAt: number;
}

function isValidBookmark(b: unknown): b is QuranBookmark {
  if (typeof b !== 'object' || b === null) return false;
  const v = b as Record<string, unknown>;
  return (
    typeof v.surah === 'number' && v.surah >= 1 && v.surah <= 114 &&
    typeof v.ayah === 'number' && v.ayah >= 1 &&
    typeof v.surahName === 'string' && typeof v.englishName === 'string' &&
    typeof v.savedAt === 'number'
  );
}

export function loadBookmarks(): QuranBookmark[] {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidBookmark).slice(0, MAX_BOOKMARKS);
  } catch {
    return [];
  }
}

function saveBookmarks(list: QuranBookmark[]): void {
  try {
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
  } catch {
    // Ignore — see saveQuranSettings.
  }
}

/** Add a bookmark (newest first). Adding one that already exists moves it to the top. */
export function addBookmark(entry: QuranBookmark): QuranBookmark[] {
  const list = loadBookmarks().filter((b) => !(b.surah === entry.surah && b.ayah === entry.ayah));
  list.unshift(entry);
  const trimmed = list.slice(0, MAX_BOOKMARKS);
  saveBookmarks(trimmed);
  return trimmed;
}

export function removeBookmark(surah: number, ayah: number): QuranBookmark[] {
  const list = loadBookmarks().filter((b) => !(b.surah === surah && b.ayah === ayah));
  saveBookmarks(list);
  return list;
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return (parsed as HistoryEntry[]).filter(
      (h) =>
        typeof h === 'object' && h !== null &&
        typeof h.surah === 'number' && h.surah >= 1 && h.surah <= 114 &&
        typeof h.ayah === 'number' && h.ayah >= 1 &&
        typeof h.surahName === 'string' && typeof h.englishName === 'string' &&
        typeof h.visitedAt === 'number',
    ).slice(0, MAX_HISTORY);
  } catch {
    return [];
  }
}

/** Record a surah visit (newest first, one entry per surah). */
export function recordHistory(entry: HistoryEntry): HistoryEntry[] {
  const list = loadHistory().filter((h) => h.surah !== entry.surah);
  list.unshift(entry);
  const trimmed = list.slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore — see saveQuranSettings.
  }
  return trimmed;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // Ignore.
  }
}

export interface LastRead {
  surah: number;
  ayah: number;
  /** Arabic surah name, e.g. "سُورَةُ البَقَرَةِ" */
  surahName: string;
  englishName: string;
  savedAt: number;
}

export function loadQuranSettings(): QuranSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_QURAN_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<QuranSettings>;
    return {
      arabicFontSize:
        typeof parsed.arabicFontSize === 'number'
          ? Math.min(48, Math.max(24, Math.round(parsed.arabicFontSize)))
          : DEFAULT_QURAN_SETTINGS.arabicFontSize,
      showTranslation:
        typeof parsed.showTranslation === 'boolean'
          ? parsed.showTranslation
          : DEFAULT_QURAN_SETTINGS.showTranslation,
      showTransliteration:
        typeof parsed.showTransliteration === 'boolean'
          ? parsed.showTransliteration
          : DEFAULT_QURAN_SETTINGS.showTransliteration,
    };
  } catch {
    return { ...DEFAULT_QURAN_SETTINGS };
  }
}

export function saveQuranSettings(settings: QuranSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage full or unavailable — reading still works, settings just
    // don't persist. Never break the page over this.
  }
}

export function loadLastRead(): LastRead | null {
  try {
    const raw = localStorage.getItem(LAST_READ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastRead;
    if (
      typeof parsed.surah !== 'number' ||
      typeof parsed.ayah !== 'number' ||
      parsed.surah < 1 ||
      parsed.surah > 114 ||
      parsed.ayah < 1
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLastRead(entry: LastRead): void {
  try {
    localStorage.setItem(LAST_READ_KEY, JSON.stringify(entry));
  } catch {
    // Ignore — see saveQuranSettings.
  }
}

export function clearLastRead(): void {
  try {
    localStorage.removeItem(LAST_READ_KEY);
  } catch {
    // Ignore.
  }
}

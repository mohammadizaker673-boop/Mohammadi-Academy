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

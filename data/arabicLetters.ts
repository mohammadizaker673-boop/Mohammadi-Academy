/**
 * Arabic alphabet data for the Arabic Learning Laboratory.
 * Verified against standard references (openarabic.org, Wikipedia
 * "Arabic alphabet", arabicwithhamid.com): 28 letters in hijai order,
 * the 14 sun / 14 moon letters, and the 6 letters that never join to the
 * letter after them (ا د ذ ر ز و).
 */

export interface ArabicLetter {
  /** Isolated form, as shown in the alphabet chart. */
  isolated: string;
  /** Letter name in Arabic. */
  nameArabic: string;
  /** Letter name in English letters. */
  name: string;
  /** Plain-English sound hint. */
  sound: string;
  sun: boolean;
  /** Joins to the letter that follows it (false for ا د ذ ر ز و). */
  joinsNext: boolean;
}

export const ARABIC_LETTERS: ArabicLetter[] = [
  { isolated: 'ا', nameArabic: 'أَلِف', name: 'Alif', sound: 'Long "a", as in "father"', sun: false, joinsNext: false },
  { isolated: 'ب', nameArabic: 'بَاء', name: 'Ba', sound: '"b", as in "bed"', sun: false, joinsNext: true },
  { isolated: 'ت', nameArabic: 'تَاء', name: 'Ta', sound: '"t", as in "ten"', sun: true, joinsNext: true },
  { isolated: 'ث', nameArabic: 'ثَاء', name: 'Tha', sound: '"th", as in "think"', sun: true, joinsNext: true },
  { isolated: 'ج', nameArabic: 'جِيم', name: 'Jim', sound: '"j", as in "jam"', sun: false, joinsNext: true },
  { isolated: 'ح', nameArabic: 'حَاء', name: 'Ha', sound: 'Breathy "h" from deep in the throat — no English match', sun: false, joinsNext: true },
  { isolated: 'خ', nameArabic: 'خَاء', name: 'Kha', sound: '"kh", as in Scottish "loch"', sun: false, joinsNext: true },
  { isolated: 'د', nameArabic: 'دَال', name: 'Dal', sound: '"d", as in "door"', sun: true, joinsNext: false },
  { isolated: 'ذ', nameArabic: 'ذَال', name: 'Dhal', sound: '"dh", as in "this"', sun: true, joinsNext: false },
  { isolated: 'ر', nameArabic: 'رَاء', name: 'Ra', sound: 'Rolled "r"', sun: true, joinsNext: false },
  { isolated: 'ز', nameArabic: 'زَاي', name: 'Zay', sound: '"z", as in "zoo"', sun: true, joinsNext: false },
  { isolated: 'س', nameArabic: 'سِين', name: 'Sin', sound: '"s", as in "sun"', sun: true, joinsNext: true },
  { isolated: 'ش', nameArabic: 'شِين', name: 'Shin', sound: '"sh", as in "ship"', sun: true, joinsNext: true },
  { isolated: 'ص', nameArabic: 'صَاد', name: 'Sad', sound: 'Heavy "s" — deep and emphatic', sun: true, joinsNext: true },
  { isolated: 'ض', nameArabic: 'ضَاد', name: 'Dad', sound: 'Heavy "d" — deep and emphatic', sun: true, joinsNext: true },
  { isolated: 'ط', nameArabic: 'طَاء', name: 'Ta', sound: 'Heavy "t" — deep and emphatic', sun: true, joinsNext: true },
  { isolated: 'ظ', nameArabic: 'ظَاء', name: 'Za', sound: 'Heavy "dh" — deep and emphatic', sun: true, joinsNext: true },
  { isolated: 'ع', nameArabic: 'عَيْن', name: 'Ayn', sound: 'Voiced sound from the throat — no English match', sun: false, joinsNext: true },
  { isolated: 'غ', nameArabic: 'غَيْن', name: 'Ghayn', sound: '"gh" — a gargled "r", like French "r"', sun: false, joinsNext: true },
  { isolated: 'ف', nameArabic: 'فَاء', name: 'Fa', sound: '"f", as in "fun"', sun: false, joinsNext: true },
  { isolated: 'ق', nameArabic: 'قَاف', name: 'Qaf', sound: 'Deep "q" from the back of the throat', sun: false, joinsNext: true },
  { isolated: 'ك', nameArabic: 'كَاف', name: 'Kaf', sound: '"k", as in "kite"', sun: false, joinsNext: true },
  { isolated: 'ل', nameArabic: 'لَام', name: 'Lam', sound: '"l", as in "lamp"', sun: true, joinsNext: true },
  { isolated: 'م', nameArabic: 'مِيم', name: 'Mim', sound: '"m", as in "moon"', sun: false, joinsNext: true },
  { isolated: 'ن', nameArabic: 'نُون', name: 'Nun', sound: '"n", as in "noon"', sun: true, joinsNext: true },
  { isolated: 'ه', nameArabic: 'هَاء', name: 'Ha', sound: '"h", as in "hat"', sun: false, joinsNext: true },
  { isolated: 'و', nameArabic: 'وَاو', name: 'Waw', sound: '"w", as in "wet" — also a long "oo"', sun: false, joinsNext: false },
  { isolated: 'ي', nameArabic: 'يَاء', name: 'Ya', sound: '"y", as in "yes" — also a long "ee"', sun: false, joinsNext: true },
];

export interface Harakah {
  name: string;
  arabic: string;
  mark: string;
  sound: string;
  example: string;
  exampleTransliteration: string;
  exampleMeaning: string;
}

/** The short vowels and marks that change how a letter sounds. */
export const HARAKAAT: Harakah[] = [
  { name: 'Fatha', arabic: 'فَتْحَة', mark: 'ـَ', sound: 'Short "a" — as in "cat"', example: 'بَ', exampleTransliteration: 'ba', exampleMeaning: 'ba' },
  { name: 'Damma', arabic: 'ضَمَّة', mark: 'ـُ', sound: 'Short "u" — as in "put"', example: 'بُ', exampleTransliteration: 'bu', exampleMeaning: 'bu' },
  { name: 'Kasra', arabic: 'كَسْرَة', mark: 'ـِ', sound: 'Short "i" — as in "bit"', example: 'بِ', exampleTransliteration: 'bi', exampleMeaning: 'bi' },
  { name: 'Sukun', arabic: 'سُكُون', mark: 'ـْ', sound: 'No vowel — the letter is said plainly', example: 'بْ', exampleTransliteration: 'b', exampleMeaning: 'b (no vowel)' },
  { name: 'Shadda', arabic: 'شَدَّة', mark: 'ـّ', sound: 'Doubles the letter — say it twice, held together', example: 'بَّ', exampleTransliteration: 'bba', exampleMeaning: 'bba' },
  { name: 'Tanwin', arabic: 'تَنْوِين', mark: 'ـً', sound: 'Adds an "n" sound at the end of the word', example: 'بً', exampleTransliteration: 'ban', exampleMeaning: 'ban' },
];

export interface FirstWord {
  arabic: string;
  transliteration: string;
  meaning: string;
}

/** Simple everyday words to practise reading — each uses only letters and marks taught above. */
export const FIRST_WORDS: FirstWord[] = [
  { arabic: 'بَيْتٌ', transliteration: 'baytun', meaning: 'a house' },
  { arabic: 'كِتَابٌ', transliteration: 'kitaabun', meaning: 'a book' },
  { arabic: 'مَسْجِدٌ', transliteration: 'masjidun', meaning: 'a mosque' },
  { arabic: 'قَلْبٌ', transliteration: 'qalbun', meaning: 'a heart' },
  { arabic: 'نُورٌ', transliteration: 'nuurun', meaning: 'light' },
  { arabic: 'سَلَامٌ', transliteration: 'salaamun', meaning: 'peace' },
  { arabic: 'قَمَرٌ', transliteration: 'qamarun', meaning: 'a moon' },
  { arabic: 'شَمْسٌ', transliteration: 'shamsun', meaning: 'a sun' },
];

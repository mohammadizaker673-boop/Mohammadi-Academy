/**
 * Tajweed rules for the Tajweed Learning Lab.
 *
 * Rules verified against standard references (2026-12-04):
 * quranicma.com, quranhabit.com, en.muslim-alim.com, tajweedmastersacademy.com.
 * Every Quranic example below is a well-known phrase with its surah:ayah
 * reference — Izhar, Idgham, Iqlab, Ikhfa, Meem Saakinah, Ghunnah,
 * Qalqalah, the five Madd types and the heavy letters. No verse text is
 * invented or altered here.
 */

export interface TajweedExample {
  /** Arabic phrase as written in the mushaf (with the rule applied). */
  arabic: string;
  transliteration: string;
  meaning: string;
  /** e.g. "Al-Fatiha 1:7" */
  ref: string;
  /** What to listen for in this example. */
  note: string;
}

export interface TajweedRule {
  id: string;
  name: string;
  arabic: string;
  /** One-line plain-English summary. */
  summary: string;
  /** The letters this rule is about, in Arabic. */
  letters: string[];
  lettersLabel: string;
  /** How the rule works, in plain English. */
  howTo: string;
  /** How long the sound lasts, where it applies. */
  counts?: string;
  examples: TajweedExample[];
}

export const TAJWEED_RULES: TajweedRule[] = [
  {
    id: 'izhar',
    name: 'Izhar — Clear Pronunciation',
    arabic: 'الإظهار',
    summary: 'When a noon sakinah or tanween meets a throat letter, pronounce the "n" sound clearly, with no hiding and no nasal stretch.',
    letters: ['ء', 'ه', 'ع', 'ح', 'غ', 'خ'],
    lettersLabel: 'The 6 throat letters',
    howTo:
      'Izhar means "to make clear". The noon sakinah (نْ) or tanween is read plainly and crisply, exactly as written — the sound does not blend into the next letter. It happens before the six letters that come from the throat.',
    examples: [
      {
        arabic: 'أَنْعَمْتَ',
        transliteration: 'an‘amta',
        meaning: 'You bestowed favour',
        ref: 'Al-Fatiha 1:7',
        note: 'The noon sakinah in "an" sits before ع (a throat letter), so the "n" is pronounced clearly.',
      },
    ],
  },
  {
    id: 'idgham',
    name: 'Idgham — Merging',
    arabic: 'الإدغام',
    summary: 'When a noon sakinah or tanween meets one of the letters of يرملون, the "n" sound merges into the next letter.',
    letters: ['ي', 'ر', 'م', 'ل', 'و', 'ن'],
    lettersLabel: 'The 6 letters of يرملون',
    howTo:
      'Idgham means "to merge". The noon sakinah or tanween disappears into the next letter, which is then read with a slight doubling. With the letters ي ن م و the merge carries a nasal sound (ghunnah) for 2 counts; with ل and ر there is no nasal sound at all.',
    examples: [
      {
        arabic: 'مَن يَقُولُ',
        transliteration: 'man yaqūlu',
        meaning: 'who say',
        ref: 'Al-Baqarah 2:8',
        note: 'Noon sakinah before ي merges with a nasal sound held for 2 counts — "may-yaqūlu".',
      },
      {
        arabic: 'مِن لَّدُنْهُ',
        transliteration: 'min ladunhu',
        meaning: 'from Him',
        ref: 'Al-Kahf 18:2',
        note: 'Noon sakinah before ل merges with no nasal sound at all — "mil-ladunhu".',
      },
    ],
  },
  {
    id: 'iqlab',
    name: 'Iqlab — Conversion',
    arabic: 'الإقلاب',
    summary: 'When a noon sakinah or tanween meets the letter ب, the "n" sound turns into an "m" sound.',
    letters: ['ب'],
    lettersLabel: 'Only before the letter ب',
    howTo:
      'Iqlab means "to convert". The noon sakinah or tanween is changed into a meem sound, read with a light nasal sound (ghunnah) for 2 counts. You will see a small meem written above the noon in the mushaf to show this.',
    examples: [
      {
        arabic: 'مِنۢ بَعْدِ',
        transliteration: 'min ba‘di',
        meaning: 'after',
        ref: 'Al-Baqarah 2:27',
        note: 'The noon before ب is read as "m" with a nasal sound — "mim-ba‘di".',
      },
    ],
  },
  {
    id: 'ikhfa',
    name: 'Ikhfa — Hiding',
    arabic: 'الإخفاء',
    summary: 'When a noon sakinah or tanween meets one of the 15 Ikhfa letters, the "n" sound is hidden — half-pronounced, with a nasal sound.',
    letters: ['ت', 'ث', 'ج', 'د', 'ذ', 'ز', 'س', 'ش', 'ص', 'ض', 'ط', 'ظ', 'ف', 'ق', 'ك'],
    lettersLabel: 'The 15 Ikhfa letters',
    howTo:
      'Ikhfa means "to hide". The noon sakinah or tanween is not pronounced clearly and not merged fully either — the tongue moves towards the next letter while a nasal sound (ghunnah) is held for 2 counts. It applies before every letter except the throat letters (Izhar), يرملون (Idgham) and ب (Iqlab).',
    examples: [
      {
        arabic: 'مِن شَرِّ',
        transliteration: 'min sharri',
        meaning: 'from the evil of',
        ref: 'Al-Falaq 113:2',
        note: 'The noon before ش is hidden with a nasal sound — the "n" is felt, not said plainly.',
      },
    ],
  },
  {
    id: 'meem-sakinah',
    name: 'Meem Saakinah — The Three Rules',
    arabic: 'أحكام الميم الساكنة',
    summary: 'A meem with sukoon has three rules of its own: hide it before ب, merge it before م, and pronounce it clearly before every other letter.',
    letters: ['ب', 'م'],
    lettersLabel: 'Watch for ب and م after a still meem',
    howTo:
      'A sakinah meem (مْ) follows three rules. Before ب it is hidden with a nasal sound (Ikhfa Shafawi). Before م it merges into the next meem with a nasal sound (Idgham Shafawi). Before any other letter it is pronounced clearly (Izhar Shafawi) — taking care not to hide it before ف or و, which sound close to meem.',
    examples: [
      {
        arabic: 'تَرْمِيهِم بِحِجَارَةٍ',
        transliteration: 'tarmīhim biḥijārah',
        meaning: 'striking them with stones',
        ref: 'Al-Fil 105:4',
        note: 'Meem sakinah before ب — hidden with a nasal sound (Ikhfa Shafawi).',
      },
      {
        arabic: 'لَكُم مَّا',
        transliteration: 'lakum mā',
        meaning: 'for you is what',
        ref: 'Al-Baqarah 2:29',
        note: 'Meem sakinah before م — the two meems merge into one, held with a nasal sound (Idgham Shafawi).',
      },
      {
        arabic: 'هُمْ فِيهَا',
        transliteration: 'hum fīhā',
        meaning: 'they are in it',
        ref: 'Al-Baqarah 2:25',
        note: 'Meem sakinah before ف — pronounced clearly (Izhar Shafawi).',
      },
    ],
  },
  {
    id: 'ghunnah',
    name: 'Ghunnah — The Nasal Sound',
    arabic: 'الغنة',
    summary: 'A doubled noon or meem (with shaddah) is held for 2 counts with a nasal sound coming from the nose.',
    letters: ['نّ', 'مّ'],
    lettersLabel: 'Noon or meem with shaddah',
    howTo:
      'Ghunnah is the nasal sound that comes from the nose. Whenever you see a noon or a meem with a shaddah (ّ), hold that letter for 2 counts and let the sound hum through the nose. It is the same nasal sound you hear in Idgham with ghunnah, Ikhfa and Iqlab.',
    counts: 'Held for 2 counts (2 harakaat).',
    examples: [
      {
        arabic: 'إِنَّا',
        transliteration: 'innā',
        meaning: 'Indeed, We',
        ref: 'Al-Qadr 97:1',
        note: 'The doubled noon in "innā" is held for 2 counts with a clear nasal hum.',
      },
    ],
  },
  {
    id: 'qalqalah',
    name: 'Qalqalah — The Echo',
    arabic: 'القلقلة',
    summary: 'Five letters bounce with a small echo when they carry a sukoon: ق ط ب ج د — remembered as قطب جد.',
    letters: ['ق', 'ط', 'ب', 'ج', 'د'],
    lettersLabel: 'The 5 letters of قطب جد',
    howTo:
      'Qalqalah means "to echo" or "bounce". When one of these five letters carries a sukoon — or when you stop on it at the end of a word — it is released with a small bounce, like a soft echo. It is strongest at the end of a word when stopping, and gentlest in the middle of a word.',
    examples: [
      {
        arabic: 'أَحَدٌ',
        transliteration: 'aḥad',
        meaning: 'One',
        ref: 'Al-Ikhlas 112:1',
        note: 'When stopping on "aḥad", the final د bounces — "aḥad" with a clear little echo.',
      },
    ],
  },
  {
    id: 'madd',
    name: 'Madd — Stretching the Vowels',
    arabic: 'المد',
    summary: 'Long vowels are stretched: naturally for 2 counts, longer when a hamzah or a sukoon follows.',
    letters: ['ا', 'و', 'ي'],
    lettersLabel: 'The 3 Madd letters: alif, waw, ya',
    howTo:
      'Madd means "stretching". The three long vowels — alif, waw and ya — are held longer than a short vowel. The natural stretch (Madd Tabi‘i) is 2 counts. When a hamzah follows in the same word (Muttasil) or in the next word (Munfasil), stretch 4–5 counts. When a sukoon with shaddah follows (Lazim), stretch a full 6 counts. When you stop on a word ending in a long vowel (Madd ‘Aarid), stretch 2, 4 or 6 counts — your choice.',
    counts: 'Tabi‘i 2 · Muttasil 4–5 · Munfasil 4–5 · Lazim 6 · ‘Aarid 2, 4 or 6.',
    examples: [
      {
        arabic: 'قَالَ',
        transliteration: 'qāla',
        meaning: 'He said',
        ref: 'Al-Baqarah 2:30',
        note: 'Madd Tabi‘i — the alif is stretched naturally for 2 counts.',
      },
      {
        arabic: 'السَّمَاءِ',
        transliteration: 'as-samā’i',
        meaning: 'the sky',
        ref: 'Al-Baqarah 2:19',
        note: 'Madd Muttasil — the long alif and the hamzah are in one word, stretched 4–5 counts.',
      },
      {
        arabic: 'إِنَّا أَعْطَيْنَاكَ',
        transliteration: 'innā a‘ṭaynāka',
        meaning: 'Indeed, We have given you',
        ref: 'Al-Kawthar 108:1',
        note: 'Madd Munfasil — the stretch ends one word and the hamzah starts the next, stretched 4–5 counts.',
      },
      {
        arabic: 'الْحَاقَّةُ',
        transliteration: 'al-ḥāqqah',
        meaning: 'The Inevitable Reality',
        ref: 'Al-Haqqah 69:1',
        note: 'Madd Lazim — the long alif is followed by a doubled letter, stretched a full 6 counts.',
      },
      {
        arabic: 'الْعَالَمِينَ',
        transliteration: 'al-‘ālamīn',
        meaning: 'the worlds',
        ref: 'Al-Fatiha 1:2',
        note: 'Madd ‘Aarid — when stopping here, the final stretch is 2, 4 or 6 counts, your choice.',
      },
    ],
  },
  {
    id: 'heavy-letters',
    name: 'Heavy Letters — Tafkheem',
    arabic: 'التفخيم',
    summary: 'Seven letters are pronounced heavy, with a full mouth: خ ص ض غ ط ق ظ — remembered as خص ضغط قظ.',
    letters: ['خ', 'ص', 'ض', 'غ', 'ط', 'ق', 'ظ'],
    lettersLabel: 'The 7 heavy letters of خص ضغط قظ',
    howTo:
      'Tafkheem means "making heavy". These seven letters are read with the back of the tongue raised and the mouth full, giving them a deep, heavy sound. The letter ر (ra) is also heavy when it carries a fathah or dammah, and light when it carries a kasrah. All other letters are read light.',
    examples: [
      {
        arabic: 'الصِّرَاطَ',
        transliteration: 'aṣ-ṣirāṭa',
        meaning: 'the path',
        ref: 'Al-Fatiha 1:6',
        note: 'The ṣād is heavy and full-mouthed, while the letters around it stay light.',
      },
    ],
  },
];

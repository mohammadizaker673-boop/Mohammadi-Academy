/**
 * Islamic Knowledge Quiz — questions.
 *
 * Every answer is verified against a trusted source before it is used:
 * - Quran facts (surah/ayah counts, longest/shortest surah, Bismillah
 *   exception in Surah 9, 30 juz) come from the site's own verified
 *   surah data (data/surahMeta.ts — 114 surahs, 6,236 ayahs).
 * - First revelation "Iqra" (96:1), Ramadan (2:185), Laylat al-Qadr
 *   (97:1) and the ~23 years of revelation: verified 2026-12-04 against
 *   quran.com, Bayyinah and IslamQA.
 * - Hadith questions: Sahih al-Bukhari 5015, Sahih Muslim 804, Sahih
 *   al-Bukhari 4474, Sahih Muslim 780, Jami' at-Tirmidhi 2891 (hasan) —
 *   verified 2026-12-04. The "Ya-Sin is the heart of the Quran" report
 *   (Tirmidhi 2887) is WEAK and is never used here.
 */

export interface QuizQuestion {
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    category: 'The Quran',
    question: 'How many surahs (chapters) are in the Quran?',
    options: ['110', '114', '116', '120'],
    correctIndex: 1,
    explanation: 'The Quran has 114 surahs, from Al-Fatiha to An-Nas.',
    source: '114 surahs — see the Quran reader',
  },
  {
    category: 'The Quran',
    question: 'How many ayahs (verses) are in the Quran?',
    options: ['6,000', '6,236', '6,348', '6,666'],
    correctIndex: 1,
    explanation:
      'The standard Uthmani count is 6,236 verses. The number 6,666 is a common saying, but it is not the counted total.',
    source: 'Standard count: 6,236 ayahs',
  },
  {
    category: 'The Quran',
    question: 'What was the very first word revealed to the Prophet Muhammad (peace be upon him)?',
    options: ['Bismillah', 'Alhamdulillah', 'Iqra — "Read"', 'Qul — "Say"'],
    correctIndex: 2,
    explanation:
      'The first revealed words were the first five verses of Surah Al-Alaq: "Read, in the name of your Lord who created" (96:1).',
    source: 'Quran 96:1 — Surah Al-Alaq',
  },
  {
    category: 'The Quran',
    question: 'In which month did the revelation of the Quran begin?',
    options: ['Muharram', 'Shawwal', 'Dhul-Hijjah', 'Ramadan'],
    correctIndex: 3,
    explanation: '"The month of Ramadan is that in which the Quran was revealed."',
    source: 'Quran 2:185',
  },
  {
    category: 'The Quran',
    question: 'On which night did the revelation begin?',
    options: ['Laylat al-Qadr', 'Laylat al-Bara\'ah', 'The night of Isra', 'The 27th of Rajab'],
    correctIndex: 0,
    explanation: '"Indeed, We sent it down during the Night of Decree."',
    source: 'Quran 97:1 — Surah Al-Qadr',
  },
  {
    category: 'The Quran',
    question: 'Over about how many years was the Quran revealed?',
    options: ['10 years', '13 years', '23 years', '40 years'],
    correctIndex: 2,
    explanation:
      'The Quran was revealed gradually to the Prophet (peace be upon him) over about 23 years, in Makkah and Madinah.',
    source: 'Revealed piecemeal over 23 years',
  },
  {
    category: 'The Quran',
    question: 'Which is the longest surah in the Quran?',
    options: ['Aal-e-Imran', 'An-Nisa', 'Al-Baqarah', "Al-Ma'idah"],
    correctIndex: 2,
    explanation: 'Surah Al-Baqarah is the longest surah, with 286 verses.',
    source: 'Surah Al-Baqarah — 286 ayahs',
  },
  {
    category: 'The Quran',
    question: 'Which is the shortest surah in the Quran?',
    options: ['Al-Ikhlas', 'An-Nas', 'Al-Kawthar', 'Al-Asr'],
    correctIndex: 2,
    explanation: 'Surah Al-Kawthar is the shortest surah, with just 3 verses.',
    source: 'Surah Al-Kawthar — 3 ayahs',
  },
  {
    category: 'The Quran',
    question: 'Which surah does NOT begin with Bismillah?',
    options: ['Al-Anfal', 'At-Tawbah', 'Yunus', 'Hud'],
    correctIndex: 1,
    explanation:
      'Surah At-Tawbah (9) is the only surah that does not begin with "Bismillah ar-Rahman ar-Rahim".',
    source: 'Surah At-Tawbah (9)',
  },
  {
    category: 'The Quran',
    question: 'Into how many juz (parts) is the Quran divided for reading?',
    options: ['10', '30', '60', '114'],
    correctIndex: 1,
    explanation: 'The Quran is divided into 30 equal juz, so one part can be read each day of Ramadan.',
    source: '30 juz — see the Quran reader',
  },
  {
    category: 'Hadith',
    question: 'Which surah did the Prophet (peace be upon him) say equals a third of the Quran?',
    options: ['Al-Fatiha', 'Al-Ikhlas', 'Al-Kawthar', 'An-Nas'],
    correctIndex: 1,
    explanation:
      'The Prophet (peace be upon him) said: "By Him in Whose Hand my soul is, it is equal to one-third of the Quran."',
    source: 'Sahih al-Bukhari 5015',
  },
  {
    category: 'Hadith',
    question: 'Which two surahs are called "the two bright ones"?',
    options: [
      'Al-Fatiha and Al-Ikhlas',
      'Al-Baqarah and Aal-e-Imran',
      'Al-Kahf and Al-Mulk',
      'An-Nas and Al-Falaq',
    ],
    correctIndex: 1,
    explanation:
      'The Prophet (peace be upon him) said: "Recite the two bright ones, Al-Baqarah and Aal-e-Imran, for on the Day of Resurrection they will come as two clouds."',
    source: 'Sahih Muslim 804',
  },
  {
    category: 'Hadith',
    question: 'Which surah did the Prophet (peace be upon him) call the greatest surah in the Quran?',
    options: ['Al-Baqarah', 'Al-Fatiha', 'Al-Ikhlas', 'Al-Kahf'],
    correctIndex: 1,
    explanation:
      'The Prophet (peace be upon him) said: "I will teach you the greatest surah in the Quran" — then recited Al-Fatiha.',
    source: 'Sahih al-Bukhari 4474',
  },
  {
    category: 'Hadith',
    question: 'Reciting which surah in a house makes Shaytan flee from it?',
    options: ['Al-Kahf', 'Al-Mulk', 'Al-Baqarah', 'Ar-Rahman'],
    correctIndex: 2,
    explanation:
      'The Prophet (peace be upon him) said: "Do not make your houses into graves, for Satan flees from a house in which Surah Al-Baqarah is recited."',
    source: 'Sahih Muslim 780',
  },
  {
    category: 'Hadith',
    question: 'Which surah will intercede for the one who reads it until he is forgiven?',
    options: ['Al-Mulk', 'Al-Kahf', "Al-Waqi'ah", 'Ar-Rahman'],
    correctIndex: 0,
    explanation:
      'The Prophet (peace be upon him) said there is a surah of thirty verses that interceded for a man until he was forgiven — Surah Al-Mulk.',
    source: "Jami' at-Tirmidhi 2891 (hasan)",
  },
];

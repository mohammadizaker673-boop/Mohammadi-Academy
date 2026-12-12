import type { LucideIcon } from 'lucide-react';
import { AudioLines, BookMarked, BookOpen, Brain, CalendarCheck, CalendarDays, Clock, Compass, Hand, HandCoins, Languages, MoonStar, PencilLine, ScrollText, Search, Sparkles } from 'lucide-react';

/**
 * Free Tools registry — the ten tools under /tools/.
 * Each tool is its own page (own route, own SEO title/meta, own sitemap
 * entry) so it can rank for what people actually search for.
 */
export interface ToolMeta {
  slug: string;
  path: string;
  title: string;
  short: string;
  description: string;
  icon: LucideIcon;
  image: string;
  imageAlt: string;
}

export const TOOLS: ToolMeta[] = [
  {
    slug: 'prayer-times',
    path: '/tools/prayer-times',
    title: 'Prayer Times',
    short: 'Daily prayer times for any city',
    description:
      'Accurate Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha times for any city in the world, with the Hijri date. Free, no sign-up.',
    icon: Clock,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Mosque_at_Sunset_-_Ramaswamy.jpg/960px-Mosque_at_Sunset_-_Ramaswamy.jpg',
    imageAlt: 'Mosque domes and minarets silhouetted against a sunset sky',
  },
  {
    slug: 'qibla',
    path: '/tools/qibla',
    title: 'Qibla Direction',
    short: 'Find the direction of the Kaaba',
    description:
      'Find the exact Qibla direction from your location or any city — compass bearing and distance to the Kaaba in Makkah.',
    icon: Compass,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/The_Kaaba_during_Hajj_-_edited.jpg/960px-The_Kaaba_during_Hajj_-_edited.jpg',
    imageAlt: 'The Kaaba in Makkah surrounded by worshippers',
  },
  {
    slug: 'hijri-converter',
    path: '/tools/hijri-converter',
    title: 'Hijri Date Converter',
    short: 'Convert between Gregorian and Hijri dates',
    description:
      'Convert any date between the Gregorian calendar and the Hijri (Islamic) calendar, and see today’s date in both.',
    icon: CalendarDays,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/El_moez_street_..jpg/960px-El_moez_street_..jpg',
    imageAlt: 'Illuminated minarets under a crescent moon at night',
  },
  {
    slug: 'zakat-calculator',
    path: '/tools/zakat-calculator',
    title: 'Zakat Calculator',
    short: 'Work out your Zakat in seconds',
    description:
      'Calculate your Zakat at 2.5% on cash, gold, silver and business assets above the nisab threshold.',
    icon: HandCoins,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Golden_treasure_of_Kosice%2C_detail_of_the_exposition-3.jpg/960px-Golden_treasure_of_Kosice%2C_detail_of_the_exposition-3.jpg',
    imageAlt: 'Gold coins, a reminder of wealth given in Zakat',
  },
  {
    slug: 'duas',
    path: '/tools/duas',
    title: 'Dua Library',
    short: 'Authentic daily duas with translation',
    description:
      'Authentic duas for everyday moments — waking up, eating, entering your home, travelling and more — with Arabic, transliteration and English translation.',
    icon: BookOpen,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Prayer_at_night.jpg/960px-Prayer_at_night.jpg',
    imageAlt: 'A man raising his hands in dua',
  },
  {
    slug: 'tasbih-counter',
    path: '/tools/tasbih-counter',
    title: 'Tasbih Counter',
    short: 'Count your daily dhikr',
    description:
      'Count your daily dhikr — SubhanAllah, Alhamdulillah, Allahu Akbar and more — with targets of 33, 100 or 500, saved on your device.',
    icon: Hand,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1c/Spiritual_devotion_Prayer_beads_reflecting_the_daily_Islamic_life_of_the_Tausug._%28Tasbih%29.jpg/960px-Spiritual_devotion_Prayer_beads_reflecting_the_daily_Islamic_life_of_the_Tausug._%28Tasbih%29.jpg',
    imageAlt: 'Green prayer beads used for dhikr',
  },
  {
    slug: '99-names-of-allah',
    path: '/tools/99-names-of-allah',
    title: '99 Names of Allah',
    short: 'Asma ul Husna with meanings',
    description:
      'Asma ul Husna — all 99 Beautiful Names of Allah with Arabic, transliteration and English meaning.',
    icon: Sparkles,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Sheikh-Lotf-Allah_mosque_wall_and_ceiling_2.jpg/960px-Sheikh-Lotf-Allah_mosque_wall_and_ceiling_2.jpg',
    imageAlt: 'Ornate dome interior of a mosque',
  },
  {
    slug: 'quran-verse-search',
    path: '/tools/quran-verse-search',
    title: 'Quran Verse Search',
    short: 'Search the Quran by keyword',
    description:
      'Search the Holy Quran by keyword — in English or Arabic — and read matching verses with surah and ayah references, Arabic text and English translation.',
    icon: Search,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Opening_pages_from_the_Qur%27an_copied_by_Shaykh_Hamdallah_%28AKM_00262%29.jpg/960px-Opening_pages_from_the_Qur%27an_copied_by_Shaykh_Hamdallah_%28AKM_00262%29.jpg',
    imageAlt: 'Illuminated opening pages of a historic Quran manuscript',
  },
  {
    slug: 'ramadan-countdown',
    path: '/tools/ramadan-countdown',
    title: 'Ramadan Countdown',
    short: 'Days until the blessed month',
    description:
      'A live countdown to the next Ramadan, with the expected start date from the Hijri calendar (moon sighting decides).',
    icon: MoonStar,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Ramadan_lantern_with_quran.jpg/960px-Ramadan_lantern_with_quran.jpg',
    imageAlt: 'A Ramadan lantern glowing beside a Quran',
  },
  {
    slug: 'daily-hadith',
    path: '/tools/daily-hadith',
    title: 'Daily Hadith',
    short: 'One authentic hadith a day',
    description:
      'One authentic hadith every day from Imam an-Nawawi’s Forty Hadith, with Arabic text, English translation and the source collection.',
    icon: ScrollText,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Islamic_Manuscript_by_Muhammad_Baqir_al-Sabzevari-_1641_AD_-_1050_A.H.jpg/960px-Islamic_Manuscript_by_Muhammad_Baqir_al-Sabzevari-_1641_AD_-_1050_A.H.jpg',
    imageAlt: 'An old Islamic manuscript page',
  },
  {
    slug: 'arabic-learning',
    path: '/tools/arabic-learning',
    title: 'Arabic Learning Laboratory',
    short: 'Learn the Arabic alphabet step by step',
    description:
      'Learn to read Arabic free — all 28 letters with names and sounds, the vowel marks, and your first words to read. No sign-up, no payment.',
    icon: Languages,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Gulzar_calligraphic_panel_%28Gulzar_script%29.jpg/960px-Gulzar_calligraphic_panel_%28Gulzar_script%29.jpg',
    imageAlt: 'Classical Arabic calligraphy panel',
  },
  {
    slug: 'tajweed',
    path: '/tools/tajweed',
    title: 'Tajweed Learning Lab',
    short: 'The rules of beautiful recitation',
    description:
      'Learn Tajweed free — Izhar, Idgham, Iqlab, Ikhfa, Meem Saakinah, Ghunnah, Qalqalah, Madd and the heavy letters, each with a Quranic example. No sign-up, no payment.',
    icon: AudioLines,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Woman_reading_the_Quran_during_Ramadan_in_Cairo%2C_Egypt.jpg/960px-Woman_reading_the_Quran_during_Ramadan_in_Cairo%2C_Egypt.jpg',
    imageAlt: 'Reading the Quran by a window overlooking minarets',
  },
  {
    slug: 'islamic-quiz',
    path: '/tools/islamic-quiz',
    title: 'Islamic Knowledge Quiz',
    short: 'Test what you know — with sources',
    description:
      'Test what you know about the Quran and Hadith — 15 questions with the source for every answer. Free, no sign-up.',
    icon: Brain,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Shah-i-Zinda_geometrik_koshin_naqshi.jpg/960px-Shah-i-Zinda_geometrik_koshin_naqshi.jpg',
    imageAlt: 'Islamic geometric tilework in blue and gold',
  },
  {
    slug: 'hifz-tracker',
    path: '/tools/hifz-tracker',
    title: 'Hifz Tracker',
    short: 'Track your memorization',
    description:
      'Track your Quran memorization free — mark each surah as learning or memorized and watch your progress toward all 114 surahs. Saved on your device, no sign-up.',
    icon: BookMarked,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Students_of_Madrasa_of_Nepal.jpg/960px-Students_of_Madrasa_of_Nepal.jpg',
    imageAlt: 'Students gathered to learn and memorize the Quran',
  },
  {
    slug: 'hifz-planner',
    path: '/tools/hifz-planner',
    title: 'Hifz Planner',
    short: 'Plan your memorization day by day',
    description:
      'Plan your Quran memorization free — pick a finish date or a daily pace and get a day-by-day plan for the whole Quran, a surah range or a juz range. Saved on your device, no sign-up.',
    icon: CalendarCheck,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Axenda.JPG/960px-Axenda.JPG',
    imageAlt: 'An open daily planner',
  },
  {
    slug: 'worksheets',
    path: '/tools/worksheets',
    title: 'Worksheet Generator',
    short: 'Printable Arabic practice sheets',
    description:
      'Make free printable Arabic practice sheets — trace the letters, find the letter, practise the harakaat, and read your first words. Print or save as PDF, no sign-up.',
    icon: PencilLine,
    image:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/Buntstifte_--_2021_--_9164.jpg/960px-Buntstifte_--_2021_--_9164.jpg',
    imageAlt: 'Coloured pencils ready for practice worksheets',
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

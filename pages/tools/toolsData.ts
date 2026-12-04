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
  },
  {
    slug: 'qibla',
    path: '/tools/qibla',
    title: 'Qibla Direction',
    short: 'Find the direction of the Kaaba',
    description:
      'Find the exact Qibla direction from your location or any city — compass bearing and distance to the Kaaba in Makkah.',
    icon: Compass,
  },
  {
    slug: 'hijri-converter',
    path: '/tools/hijri-converter',
    title: 'Hijri Date Converter',
    short: 'Convert between Gregorian and Hijri dates',
    description:
      'Convert any date between the Gregorian calendar and the Hijri (Islamic) calendar, and see today’s date in both.',
    icon: CalendarDays,
  },
  {
    slug: 'zakat-calculator',
    path: '/tools/zakat-calculator',
    title: 'Zakat Calculator',
    short: 'Work out your Zakat in seconds',
    description:
      'Calculate your Zakat at 2.5% on cash, gold, silver and business assets above the nisab threshold.',
    icon: HandCoins,
  },
  {
    slug: 'duas',
    path: '/tools/duas',
    title: 'Dua Library',
    short: 'Authentic daily duas with translation',
    description:
      'Authentic duas for everyday moments — waking up, eating, entering your home, travelling and more — with Arabic, transliteration and English translation.',
    icon: BookOpen,
  },
  {
    slug: 'tasbih-counter',
    path: '/tools/tasbih-counter',
    title: 'Tasbih Counter',
    short: 'Count your daily dhikr',
    description:
      'Count your daily dhikr — SubhanAllah, Alhamdulillah, Allahu Akbar and more — with targets of 33, 100 or 500, saved on your device.',
    icon: Hand,
  },
  {
    slug: '99-names-of-allah',
    path: '/tools/99-names-of-allah',
    title: '99 Names of Allah',
    short: 'Asma ul Husna with meanings',
    description:
      'Asma ul Husna — all 99 Beautiful Names of Allah with Arabic, transliteration and English meaning.',
    icon: Sparkles,
  },
  {
    slug: 'quran-verse-search',
    path: '/tools/quran-verse-search',
    title: 'Quran Verse Search',
    short: 'Search the Quran by keyword',
    description:
      'Search the Holy Quran by keyword — in English or Arabic — and read matching verses with surah and ayah references, Arabic text and English translation.',
    icon: Search,
  },
  {
    slug: 'ramadan-countdown',
    path: '/tools/ramadan-countdown',
    title: 'Ramadan Countdown',
    short: 'Days until the blessed month',
    description:
      'A live countdown to the next Ramadan, with the expected start date from the Hijri calendar (moon sighting decides).',
    icon: MoonStar,
  },
  {
    slug: 'daily-hadith',
    path: '/tools/daily-hadith',
    title: 'Daily Hadith',
    short: 'One authentic hadith a day',
    description:
      'One authentic hadith every day from Imam an-Nawawi’s Forty Hadith, with Arabic text, English translation and the source collection.',
    icon: ScrollText,
  },
  {
    slug: 'arabic-learning',
    path: '/tools/arabic-learning',
    title: 'Arabic Learning Laboratory',
    short: 'Learn the Arabic alphabet step by step',
    description:
      'Learn to read Arabic free — all 28 letters with names and sounds, the vowel marks, and your first words to read. No sign-up, no payment.',
    icon: Languages,
  },
  {
    slug: 'tajweed',
    path: '/tools/tajweed',
    title: 'Tajweed Learning Lab',
    short: 'The rules of beautiful recitation',
    description:
      'Learn Tajweed free — Izhar, Idgham, Iqlab, Ikhfa, Meem Saakinah, Ghunnah, Qalqalah, Madd and the heavy letters, each with a Quranic example. No sign-up, no payment.',
    icon: AudioLines,
  },
  {
    slug: 'islamic-quiz',
    path: '/tools/islamic-quiz',
    title: 'Islamic Knowledge Quiz',
    short: 'Test what you know — with sources',
    description:
      'Test what you know about the Quran and Hadith — 15 questions with the source for every answer. Free, no sign-up.',
    icon: Brain,
  },
  {
    slug: 'hifz-tracker',
    path: '/tools/hifz-tracker',
    title: 'Hifz Tracker',
    short: 'Track your memorization',
    description:
      'Track your Quran memorization free — mark each surah as learning or memorized and watch your progress toward all 114 surahs. Saved on your device, no sign-up.',
    icon: BookMarked,
  },
  {
    slug: 'hifz-planner',
    path: '/tools/hifz-planner',
    title: 'Hifz Planner',
    short: 'Plan your memorization day by day',
    description:
      'Plan your Quran memorization free — pick a finish date or a daily pace and get a day-by-day plan for the whole Quran, a surah range or a juz range. Saved on your device, no sign-up.',
    icon: CalendarCheck,
  },
  {
    slug: 'worksheets',
    path: '/tools/worksheets',
    title: 'Worksheet Generator',
    short: 'Printable Arabic practice sheets',
    description:
      'Make free printable Arabic practice sheets — trace the letters, find the letter, practise the harakaat, and read your first words. Print or save as PDF, no sign-up.',
    icon: PencilLine,
  },
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

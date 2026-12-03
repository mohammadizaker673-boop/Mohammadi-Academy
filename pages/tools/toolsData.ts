import type { LucideIcon } from 'lucide-react';
import { BookOpen, CalendarDays, Clock, Compass, HandCoins } from 'lucide-react';

/**
 * Free Tools registry — the five tools under /tools/.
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
];

export function getTool(slug: string): ToolMeta | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

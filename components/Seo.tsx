import React from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Per-page SEO for the Mohammadi Academy SPA.
 *
 * A client-rendered app serves the same index.html shell for every route,
 * so search engines only ever see one title and no description unless each
 * page sets its own tags when it mounts. This component does exactly that:
 * it writes document.title, the meta description, Open Graph / Twitter
 * tags and the canonical link for the current page.
 *
 * Usage:
 *   <Seo title="About Us" description="..." path="/about" />
 * or rely on <RouteSeo /> in App.tsx, which maps static public routes
 * to their title/description automatically.
 */

const SITE_URL = 'https://mohammadiacademy.org';
const SITE_NAME = 'Mohammadi Online Quran Academy';
const DEFAULT_IMAGE = 'https://mohammadiacademy.org/academy-logo-fb.jpg';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  const selector = `meta[${attr}="${key}"]`;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export interface SeoProps {
  /** Page title without the site suffix — the suffix is added automatically. */
  title: string;
  description: string;
  /** Route path, e.g. "/about". Used for the canonical URL and og:url. */
  path?: string;
  /** og:type — "website" by default, "article" for article pages. */
  type?: 'website' | 'article';
  image?: string;
  /** True for private/app pages that must not be indexed. */
  noindex?: boolean;
  /** Optional JSON-LD structured data (e.g. Article) — written to a
   * <script type="application/ld+json"> tag in <head>. */
  jsonLd?: Record<string, unknown>;
}

function upsertJsonLd(json: string | null) {
  const existing = document.head.querySelector<HTMLScriptElement>('script#seo-jsonld');
  if (!json) {
    existing?.remove();
    return;
  }
  let el = existing;
  if (!el) {
    el = document.createElement('script');
    el.id = 'seo-jsonld';
    el.type = 'application/ld+json';
    document.head.appendChild(el);
  }
  el.textContent = json;
}

export const Seo: React.FC<SeoProps> = ({
  title,
  description,
  path = '/',
  type = 'website',
  image = DEFAULT_IMAGE,
  noindex = false,
  jsonLd,
}) => {
  const canonical = `${SITE_URL}${path === '/' ? '/' : path}`;
  // No suffix when the title already carries the site name (the homepage
  // title starts with it) — otherwise the brand appears twice.
  const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
  const jsonLdString = jsonLd ? JSON.stringify(jsonLd) : '';

  React.useEffect(() => {
    document.title = fullTitle;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:type', type);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', image);
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', image);
    upsertLink('canonical', canonical);
    upsertJsonLd(jsonLdString || null);
  }, [fullTitle, description, canonical, type, image, noindex, jsonLdString]);

  return null;
};

/** SEO metadata for the public, indexable routes.
 * Course routes are NOT here — the academy is not teaching yet (ruling
 * 2026-12-03: "no courses anywhere till now"). They are noindexed in
 * RouteSeo below and disallowed in robots.txt; the routes stay in code
 * for when teaching starts. */
export const ROUTE_SEO: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Mohammadi Academy — Free Islamic Tools, Quran Reading & Learning Guides',
    description:
      'Mohammadi Academy is a free Islamic service for Muslims everywhere — free tools for everyday worship, the Quran to read online, and practical learning guides. Free forever, no sign-up.',
  },
  '/articles': {
    title: 'Articles — Quran, Tajweed & Islamic Knowledge',
    description:
      'Read articles on the Quran, Tajweed, Hifz, Arabic and Islamic Studies from Mohammadi Online Quran Academy.',
  },
  '/links': {
    title: 'Follow Quran The Ultimate Truth — All Our Links',
    description:
      'Watch the latest video and follow Quran The Ultimate Truth and Mohammadi Academy on YouTube, Facebook, Instagram and TikTok. Free Islamic tools, Quran reading and reminders.',
  },
  '/videos': {
    title: 'Videos & Reminders',
    description:
      'Watch the latest Islamic reminders and lessons from our Facebook page, Mohammadi Academy — short videos on Allah, the Quran, the Last Day and more.',
  },
  '/quran': {
    title: 'Read the Holy Quran — Free Quran Reader',
    description:
      'Read the complete Holy Quran online for free — Arabic text, English translation, transliteration and audio recitation by Mishary Rashid Alafasy. 114 surahs and 30 juz.',
  },
  '/tools': {
    title: 'Free Islamic Tools — Prayer Times, Qibla, Hijri Calendar, Zakat Calculator & Duas',
    description:
      'Free Islamic tools from Mohammadi Online Quran Academy: prayer times for any city, Qibla direction, Hijri date converter, Zakat calculator and an authentic Dua library. No sign-up, no payment.',
  },
  '/tools/prayer-times': {
    title: 'Prayer Times — Fajr, Dhuhr, Asr, Maghrib & Isha for Any City',
    description:
      'Free daily prayer times for any city — Fajr, Sunrise, Dhuhr, Asr, Maghrib and Isha, with the Hijri date. No sign-up, no payment.',
  },
  '/tools/qibla': {
    title: 'Qibla Direction — Find the Direction of the Kaaba',
    description:
      'Find the exact Qibla direction from your location or any city — compass bearing and distance to the Kaaba in Makkah. Free, no sign-up.',
  },
  '/tools/hijri-converter': {
    title: 'Hijri Date Converter — Gregorian to Hijri & Hijri to Gregorian',
    description:
      'Convert any date between the Gregorian calendar and the Hijri (Islamic) calendar, and see today’s date in both. Free, no sign-up.',
  },
  '/tools/zakat-calculator': {
    title: 'Zakat Calculator — Work Out Your Zakat at 2.5%',
    description:
      'Calculate your Zakat at 2.5% on cash, gold, silver and business assets above the nisab threshold. Free, no sign-up.',
  },
  '/tools/duas': {
    title: 'Dua Library — Authentic Daily Duas with Translation',
    description:
      'Authentic daily duas with Arabic, transliteration and English translation — for waking up, eating, entering your home, the mosque, travelling and more. Free, no sign-up.',
  },
  '/tools/tasbih-counter': {
    title: 'Tasbih Counter — Count Your Daily Dhikr Free',
    description:
      'Free online tasbih counter for daily dhikr: SubhanAllah, Alhamdulillah, Allahu Akbar and more, with target counts of 33, 100 or 500. Your counts are saved on your device.',
  },
  '/tools/99-names-of-allah': {
    title: '99 Names of Allah — Asma ul Husna with Meanings',
    description:
      'All 99 Names of Allah (Asma ul Husna) with Arabic, transliteration and English meaning — free to read, search and reflect on.',
  },
  '/tools/quran-verse-search': {
    title: 'Quran Verse Search — Search the Quran by Keyword',
    description:
      'Search the Holy Quran by keyword — in English or Arabic — and read matching verses with surah and ayah references, Arabic text and Sahih International English translation.',
  },
  '/tools/ramadan-countdown': {
    title: 'Ramadan Countdown — How Many Days Until Ramadan?',
    description:
      'How many days until Ramadan? A free live countdown to the next Ramadan, with the expected start date — calculated from the Hijri calendar.',
  },
  '/tools/daily-hadith': {
    title: 'Daily Hadith — One Authentic Hadith Every Day',
    description:
      "One authentic hadith every day from Imam an-Nawawi's Forty Hadith — with Arabic text, English translation and the source collection. Free, no account needed.",
  },
  '/tools/arabic-learning': {
    title: 'Arabic Learning Laboratory — Learn the Arabic Alphabet Free',
    description:
      'Learn to read Arabic free — all 28 letters with names and sounds, the vowel marks, and your first words to read. No sign-up, no payment.',
  },
  '/tools/tajweed': {
    title: 'Tajweed Learning Lab — Learn the Rules of Beautiful Recitation Free',
    description:
      'Learn Tajweed free — Izhar, Idgham, Iqlab, Ikhfa, Meem Saakinah, Ghunnah, Qalqalah, Madd and the heavy letters, each with a Quranic example. No sign-up, no payment.',
  },
  '/tools/islamic-quiz': {
    title: 'Islamic Knowledge Quiz — Test What You Know About the Quran & Hadith',
    description:
      'Test what you know about the Quran and Hadith — 15 questions with the source for every answer. Free, no sign-up.',
  },
  '/tools/hifz-tracker': {
    title: 'Hifz Tracker — Track Your Quran Memorization Free',
    description:
      'Track your Quran memorization free — mark each surah as learning or memorized and watch your progress toward all 114 surahs. Saved on your device, no sign-up.',
  },
  '/tools/hifz-planner': {
    title: 'Hifz Planner — Plan Your Quran Memorization Day by Day Free',
    description:
      'Plan your Quran memorization free — pick a finish date or a daily pace and get a day-by-day plan for the whole Quran, a surah range or a juz range. Saved on your device, no sign-up.',
  },
  '/tools/worksheets': {
    title: 'Worksheet Generator — Free Printable Arabic Practice Sheets',
    description:
      'Make free printable Arabic practice sheets — trace the letters, find the letter, practise the harakaat, and read your first words. Print or save as PDF, no sign-up.',
  },
  '/store': {
    title: 'Knowledge Store — Islamic Books & Learning Resources',
    description:
      'Islamic books and learning resources from the Mohammadi Academy knowledge store.',
  },
  '/about': {
    title: 'About Us — Mohammadi Online Quran Academy',
    description:
      'Mohammadi Academy is a free Islamic service for Muslims everywhere — free tools for everyday worship, the Quran to read online, and practical learning guides. Free forever, no sign-up.',
  },
  '/resources': {
    title: 'Study Library — Free Quran Learning, Tools & Articles',
    description:
      'The Mohammadi Academy study library: a step-by-step path from the Arabic alphabet to reading and memorizing the Quran, plus free tools for everyday worship, printable practice sheets and articles. Free forever, no sign-up.',
  },
  '/faq': {
    title: 'Frequently Asked Questions',
    description:
      'Answers to common questions about Mohammadi Academy — the free tools, the Quran reader, the articles, and how everything on the site works.',
  },
  '/contact': {
    title: 'Contact Us',
    description:
      'Contact Mohammadi Academy — ask about the free tools, the Quran reader or the articles, or speak to our team. Call or WhatsApp +93 79 646 4640.',
  },
  '/privacy': {
    title: 'Privacy Policy',
    description:
      'How Mohammadi Academy handles your privacy — what the free tools store in your browser, what analytics we use, and how to contact us.',
  },
  '/terms': {
    title: 'Terms of Use',
    description:
      'The terms for using Mohammadi Academy — a free Islamic service for Muslims everywhere. Free tools, Quran reading and learning guides.',
  },
};

/**
 * Course routes that must never be indexed — the academy is not teaching
 * yet (ruling 2026-12-03: "no courses anywhere till now"). The routes
 * stay in code for when teaching starts; until then they get
 * noindex, nofollow, and robots.txt also disallows them.
 */
const NOINDEX_COURSE_ROUTES = new Set([
  '/courses',
  '/admissions',
  '/start',
  '/start-learning',
  '/hifz',
  '/learn-arabic',
  '/quran-tajweed',
  '/quran-translation',
  '/islamic-studies',
]);

/**
 * Renders the right <Seo /> for the current public route.
 * Private/app routes (admin, teacher, student, login, dashboards) are
 * marked noindex so they never appear in search results.
 * Dynamic routes (/courses/:id, /articles/:id) get a generic title here;
 * the detail pages set their own specific title once their data loads.
 */
export const RouteSeo: React.FC = () => {
  const { pathname } = useLocation();
  if (NOINDEX_COURSE_ROUTES.has(pathname) || pathname.startsWith('/courses/')) {
    return (
      <Seo
        title="Mohammadi Academy"
        description="Mohammadi Academy is a free Islamic service for Muslims everywhere — free tools, the Quran to read online, and practical learning guides."
        path={pathname}
        noindex
      />
    );
  }
  if (pathname.startsWith('/videos/')) return null; // detail page sets its own SEO
  if (pathname.startsWith('/quran/')) {
    // Reader page sets its own surah-specific title once loaded.
    return (
      <Seo
        title="Read the Quran — Free Quran Reader"
        description="Read the Holy Quran online for free — Arabic text, English translation, transliteration and audio recitation by Mishary Rashid Alafasy."
        path={pathname}
      />
    );
  }

  const meta = ROUTE_SEO[pathname];
  if (meta) {
    return <Seo title={meta.title} description={meta.description} path={pathname} />;
  }

  // /courses/* is handled by the noindex block at the top of RouteSeo.
  // /automated/* are generated player pages, not content — keep them out
  // of search results (robots.txt also disallows them).
  if (pathname.startsWith('/automated/')) {
    return (
      <Seo
        title="Free Quran Learning"
        description="Free Quran reading and Islamic learning resources from Mohammadi Academy — free tools, the Quran reader and articles for every Muslim."
        path={pathname}
        noindex
      />
    );
  }
  if (pathname.startsWith('/articles/')) {
    return (
      <Seo
        title="Article"
        description="Read this article on the Quran, Tajweed, Hifz or Islamic Studies from Mohammadi Online Quran Academy."
        path={pathname}
        type="article"
      />
    );
  }
  if (pathname.startsWith('/store/')) {
    return (
      <Seo
        title="Knowledge Store"
        description="Islamic books and learning resources from the Mohammadi Academy knowledge store."
        path={pathname}
      />
    );
  }

  // Everything else (login, dashboards, admin, teacher, student, meetings)
  // is an app page, not content — keep it out of search results.
  return <Seo title={SITE_NAME} description="Mohammadi Online Quran Academy — learn Quran, Tajweed, Arabic and Islamic Studies online." path={pathname} noindex />;
};

export default Seo;

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, GraduationCap, Languages, Library, MoonStar } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';
import { TOOLS, getTool } from './tools/toolsData';
import { FEATURED_ARTICLES } from '../data/articles';

/**
 * /resources — the Study Library. One hub that organises everything free
 * on the site: a learning path (alphabet → Tajweed → reading → hifz →
 * quiz), everyday worship tools, practice sheets and the articles.
 * Links only — no courses, no sign-ups, nothing to buy.
 */

const PATH_STEPS: { n: number; title: string; text: string; path: string; cta: string }[] = [
  {
    n: 1,
    title: 'Learn the Arabic alphabet',
    text: 'All 28 letters with their names and sounds, the sun and moon letters, and the letters that never join.',
    path: '/tools/arabic-learning',
    cta: 'Open the Arabic lab',
  },
  {
    n: 2,
    title: 'Learn the rules of recitation',
    text: 'Izhar, Idgham, Iqlab, Ikhfa and the rest — each rule with a real verse from the Quran as its example.',
    path: '/tools/tajweed',
    cta: 'Open the Tajweed lab',
  },
  {
    n: 3,
    title: 'Read the Quran',
    text: 'All 114 surahs in Arabic with English translation, per-ayah audio, and your reading position saved.',
    path: '/quran',
    cta: 'Open the Quran reader',
  },
  {
    n: 4,
    title: 'Memorize, step by step',
    text: 'Make a day-by-day plan for the whole Quran, a surah range or a juz range — then track each surah as you learn it.',
    path: '/tools/hifz-planner',
    cta: 'Plan your hifz',
  },
  {
    n: 5,
    title: 'Test what you know',
    text: '15 questions on the Quran and Hadith, with the source for every answer — so you learn from the quiz itself.',
    path: '/tools/islamic-quiz',
    cta: 'Take the quiz',
  },
];

const WORSHIP_SLUGS = [
  'prayer-times',
  'qibla',
  'hijri-converter',
  'duas',
  'tasbih-counter',
  '99-names-of-allah',
  'ramadan-countdown',
  'daily-hadith',
  'quran-verse-search',
  'zakat-calculator',
];

const SectionHeading: React.FC<{ eyebrow: string; title: string; text: string }> = ({ eyebrow, title, text }) => (
  <div className="text-center">
    <span className="tool-eyebrow">{eyebrow}</span>
    <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">{title}</h2>
    <p className="tool-muted mx-auto mt-2 max-w-2xl text-sm leading-relaxed">{text}</p>
  </div>
);

export default function StudyLibraryPage() {
  const worshipTools = WORSHIP_SLUGS.map((slug) => getTool(slug)).filter((t): t is NonNullable<typeof t> => Boolean(t));

  return (
    <div className="tool-page font-sans">
      <Seo
        title="Study Library — Free Quran Learning, Tools & Articles"
        description="The Mohammadi Academy study library: a step-by-step path from the Arabic alphabet to reading and memorizing the Quran, plus free tools for everyday worship, printable practice sheets and articles. Free forever, no sign-up."
        path="/resources"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Hero band */}
        <div className="tool-hero mt-2 px-6 py-10 text-center sm:px-10 sm:py-14">
          <span className="tool-eyebrow">Free Study Library</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-5xl">Everything to learn, in one place</h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            A path from your first letter to your first memorized surah — plus the tools for everyday worship, practice
            sheets to print, and articles to read. Free for everyone, no sign-up, no payment.
          </p>
        </div>

        {/* Learning path */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Start here"
            title="Your learning path"
            text="Five steps, in order. Finish one, move to the next — each one opens the tool or reader you need."
          />
          <div className="mt-8 space-y-4">
            {PATH_STEPS.map((step) => (
              <div key={step.n} className="tool-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#071A16] text-lg font-extrabold text-[#E5B85B]">
                  {step.n}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold">{step.title}</h3>
                  <p className="tool-muted mt-1 text-sm leading-relaxed">{step.text}</p>
                </div>
                <Link
                  to={step.path}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0E745E] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
                >
                  {step.cta}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            ))}
            <div className="tool-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#C89B3C]/20 text-lg font-extrabold text-[#8a6a1d]">
                <GraduationCap size={22} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="text-lg font-bold">Track your memorization</h3>
                <p className="tool-muted mt-1 text-sm leading-relaxed">
                  Mark each surah as learning or memorized and watch your progress toward all 114 surahs — saved on
                  your device.
                </p>
              </div>
              <Link
                to="/tools/hifz-tracker"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#0E745E] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#0A5948]"
              >
                Open the Hifz Tracker
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Everyday worship */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Every day"
            title="Tools for everyday worship"
            text="Prayer times, Qibla, duas, dhikr and more — the tools you come back to every day."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {worshipTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.slug} to={tool.path} className="tool-card group p-6">
                  <img
                    src={tool.image}
                    alt={tool.imageAlt}
                    loading="lazy"
                    className="mb-5 aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                  <span className="tool-icon-tile">
                    <Icon size={22} />
                  </span>
                  <span className="mt-4 block text-lg font-bold">{tool.title}</span>
                  <span className="tool-muted mt-1 block text-sm leading-relaxed">{tool.short}</span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
                    Open tool
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Practice + articles */}
        <section className="mt-16 grid gap-5 lg:grid-cols-2">
          <div className="tool-card flex flex-col p-7">
            <span className="tool-icon-tile">
              <Languages size={22} />
            </span>
            <h3 className="mt-4 text-xl font-bold">Practise on paper</h3>
            <p className="tool-muted mt-2 flex-1 text-sm leading-relaxed">
              Printable Arabic practice sheets — trace the letters, find the letter, practise the harakaat, and read
              your first words. Print them or save them as PDF.
            </p>
            <Link to="/tools/worksheets" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
              Make a worksheet
              <ArrowRight size={15} />
            </Link>
          </div>
          <div className="tool-card flex flex-col p-7">
            <span className="tool-icon-tile">
              <MoonStar size={22} />
            </span>
            <h3 className="mt-4 text-xl font-bold">Learn the 99 Names</h3>
            <p className="tool-muted mt-2 flex-1 text-sm leading-relaxed">
              Asma ul Husna — all 99 Beautiful Names of Allah with Arabic, transliteration and English meaning, with
              search.
            </p>
            <Link to="/tools/99-names-of-allah" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
              Open the 99 Names
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        {/* Articles */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Read & learn"
            title="Articles to read"
            text="Practical guides for learning and teaching the Quran — written as free learning content, never a sales pitch."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_ARTICLES.map((a) => (
              <Link key={a.id} to={`/articles/${a.id}`} className="tool-card group p-7">
                <img
                  src={a.image}
                  alt={a.imageAlt}
                  loading="lazy"
                  className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover"
                />
                <span className="tool-label-gold !text-[11px]">{a.category}</span>
                <h3 className="font-display mt-4 text-xl font-bold leading-snug">{a.title}</h3>
                <p className="tool-muted mt-2 flex-1 text-sm leading-relaxed">{a.excerpt}</p>
                <span className="tool-soft mt-5 flex items-center gap-2 text-xs font-bold">
                  <Clock size={13} /> {a.readTime} · {a.date}
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
                  Read article
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-muted)] bg-white px-6 py-3 text-sm font-bold transition-colors hover:border-[#0E745E]/50"
            >
              <BookOpen size={16} /> Browse all articles
            </Link>
          </div>
        </section>

        {/* All tools */}
        <section className="mt-16">
          <SectionHeading
            eyebrow="Everything free"
            title="All free tools"
            text="Every tool on the site, in one place — free forever, no sign-up, no payment."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link key={tool.slug} to={tool.path} className="tool-card group p-6">
                  <img
                    src={tool.image}
                    alt={tool.imageAlt}
                    loading="lazy"
                    className="mb-5 aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                  <span className="tool-icon-tile">
                    <Icon size={22} />
                  </span>
                  <span className="mt-4 block text-lg font-bold">{tool.title}</span>
                  <span className="tool-muted mt-1 block text-sm leading-relaxed">{tool.short}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <p className="tool-muted mt-16 flex items-center justify-center gap-2 text-center text-sm">
          <Library size={16} aria-hidden="true" />
          The Study Library is a guide to what is already free here — nothing in it costs anything, and nothing asks
          you to sign up.
        </p>
      </main>

      <PublicFooter />
    </div>
  );
}

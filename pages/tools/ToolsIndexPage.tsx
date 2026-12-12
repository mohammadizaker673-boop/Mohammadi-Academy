import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import PublicFooter from '../../components/PublicFooter';
import { Seo } from '../../components/Seo';
import { TOOLS } from './toolsData';

/**
 * /tools — the Free Tools index. Every tool is a real page with its own
 * route and SEO, so each one can rank for what people search for.
 */
const ToolsIndexPage: React.FC = () => {
  return (
    <div className="tool-page font-sans">
      <Seo
        title="Free Islamic Tools — Prayer Times, Qibla, Hijri Calendar, Zakat, Duas, Tasbih, 99 Names & More"
        description="Free Islamic tools from Mohammadi Online Quran Academy: prayer times for any city, Qibla direction, Hijri date converter, Zakat calculator, Dua library, Tasbih counter, the 99 Names of Allah, Quran verse search, Ramadan countdown and a daily hadith. No sign-up, no payment."
        path="/tools"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Hero */}
        <div className="tool-hero px-6 py-12 text-center sm:px-10 sm:py-16">
          <span className="tool-eyebrow">Free for Everyone</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-6xl">
            Free Islamic Tools
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Practical tools for everyday Muslim life — prayer times, Qibla
            direction, Hijri dates, Zakat, authentic duas, a Tasbih counter, the
            99 Names of Allah, Quran verse search, a Ramadan countdown and a
            daily hadith. Free forever, no sign-up and no payment.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-accent-300">
            {TOOLS.length} free tools · No account needed
          </p>
        </div>

        {/* Tool cards */}
        <div className="tool-fade-up mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link key={tool.slug} to={tool.path} className="tool-card group p-8">
                <img
                  src={tool.image}
                  alt={tool.imageAlt}
                  loading="lazy"
                  className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover"
                />
                <span className="tool-icon-tile tool-icon-tile-lg">
                  <Icon size={26} />
                </span>
                <span className="font-display mt-5 block text-xl font-bold">
                  {tool.title}
                </span>
                <span className="tool-muted mt-2 block flex-1 text-sm leading-relaxed">
                  {tool.description}
                </span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
                  Use it free
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}
        </div>

        {/* About the tools */}
        <section className="tool-panel mx-auto mt-16 max-w-3xl p-8 sm:p-10">
          <span className="tool-eyebrow">About these tools</span>
          <h2 className="font-display mt-4 text-2xl font-bold">Made to be used daily</h2>
          <div className="tool-gold-rule mt-4 !ml-0" />
          <div className="tool-muted mt-5 space-y-3 text-sm leading-relaxed">
            <p>
              Prayer times come from the AlAdhan prayer-times service, which
              uses well-known calculation methods — you can change the method
              to match your local masjid. Qibla direction and Hijri dates are
              calculated in your browser, so they work even with a slow
              connection.
            </p>
            <p>
              The Zakat calculator uses the nisab of 87.48 grams of gold or
              612.36 grams of silver, at prices checked on 3 December 2026.
              Gold and silver prices change daily, so check the current price
              before paying Zakat — and ask a scholar if you are unsure.
            </p>
            <p>
              Every dua in the library is from an authentic source, with its
              Arabic text, transliteration and English translation.
            </p>
            <p>
              Want a guided path through them? The{' '}
              <Link to="/resources" className="font-bold tool-emerald-text hover:underline">
                Study Library
              </Link>{' '}
              organises these tools, the Quran reader and the learning articles
              into a step-by-step path.
            </p>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ToolsIndexPage;

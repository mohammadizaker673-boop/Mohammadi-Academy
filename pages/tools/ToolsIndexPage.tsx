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
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <Seo
        title="Free Islamic Tools — Prayer Times, Qibla, Hijri Calendar, Zakat, Duas, Tasbih, 99 Names & More"
        description="Free Islamic tools from Mohammadi Online Quran Academy: prayer times for any city, Qibla direction, Hijri date converter, Zakat calculator, Dua library, Tasbih counter, the 99 Names of Allah, Quran verse search, Ramadan countdown and a daily hadith. No sign-up, no payment."
        path="/tools"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <div className="text-center">
          <span className="eyebrow">Free for Everyone</span>
          <h1 className="font-display mt-4 text-4xl font-bold md:text-5xl">
            Free Islamic Tools
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[#071A16]/60">
            Practical tools for everyday Muslim life — prayer times, Qibla
            direction, Hijri dates, Zakat, authentic duas, a Tasbih counter, the
            99 Names of Allah, Quran verse search, a Ramadan countdown and a
            daily hadith. Free forever, no sign-up and no payment.
          </p>
        </div>

        {/* Tool cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.slug}
                to={tool.path}
                className="group rounded-3xl border border-[#E5E7EB] bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:border-accent-500 hover:shadow-xl"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                  <Icon size={26} />
                </span>
                <span className="mt-5 block text-xl font-bold">{tool.title}</span>
                <span className="mt-2 block text-sm leading-relaxed text-[#071A16]/60">
                  {tool.description}
                </span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-primary-600">
                  Use it free
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </Link>
            );
          })}

          {/* Academy card */}
          <Link
            to="/start"
            className="group rounded-3xl bg-obsidian p-8 text-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl"
          >
            <span className="font-display block text-xl font-bold">
              Learn the Quran Live
            </span>
            <span className="mt-2 block text-sm leading-relaxed text-white/70">
              One-to-one Quran, Tajweed, Hifz and Arabic classes with qualified
              teachers — for kids and adults, worldwide.
            </span>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-accent-300">
              Book a free trial
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </span>
          </Link>
        </div>

        {/* About the tools */}
        <section className="mx-auto mt-16 max-w-3xl rounded-3xl border border-[#E5E7EB] bg-white p-8">
          <h2 className="font-display text-2xl font-bold">About these tools</h2>
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#071A16]/70">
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
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ToolsIndexPage;

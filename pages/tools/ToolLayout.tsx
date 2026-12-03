import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import PublicFooter from '../../components/PublicFooter';
import { Seo } from '../../components/Seo';
import { TOOLS } from './toolsData';

interface ToolLayoutProps {
  title: string;
  description: string;
  path: string;
  eyebrow: string;
  intro: string;
  currentSlug: string;
  children: React.ReactNode;
}

/**
 * Shared shell for every Free Tool page: SEO tags, public navbar,
 * emerald hero, back-to-tools link, a "more tools" grid and footer.
 */
const ToolLayout: React.FC<ToolLayoutProps> = ({
  title,
  description,
  path,
  eyebrow,
  intro,
  currentSlug,
  children,
}) => {
  const others = TOOLS.filter((t) => t.slug !== currentSlug);
  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <Seo title={title} description={description} path={path} />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/tools"
          className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 hover:text-primary-700"
        >
          <ArrowLeft size={16} /> All Free Tools
        </Link>

        <div className="mt-6 text-center">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="font-display mt-4 text-4xl font-bold md:text-5xl">{title}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-[#071A16]/60">{intro}</p>
        </div>

        <div className="mt-10">{children}</div>

        {/* More tools */}
        <section className="mt-16">
          <h2 className="font-display text-center text-2xl font-bold">
            More Free Tools
          </h2>
          <p className="mt-2 text-center text-sm text-[#071A16]/60">
            Free for everyone — no sign-up, no payment.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.slug}
                  to={tool.path}
                  className="group rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-accent-500 hover:shadow-lg"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-50 text-primary-600">
                    <Icon size={22} />
                  </span>
                  <span className="mt-4 block text-lg font-bold">{tool.title}</span>
                  <span className="mt-1 block text-sm text-[#071A16]/60">
                    {tool.short}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-600">
                    Open tool
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Academy CTA */}
        <section className="mt-16 rounded-3xl bg-obsidian px-6 py-10 text-center text-white sm:px-10">
          <h2 className="font-display text-2xl font-bold md:text-3xl">
            Learn the Quran with a Qualified Teacher
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/70">
            Live one-to-one Quran, Tajweed, Hifz and Arabic classes for kids and
            adults — from your first letters to fluent recitation.
          </p>
          <Link to="/start" className="btn-gold mt-6">
            Book a Free Trial Lesson
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ToolLayout;

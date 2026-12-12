import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PublicNavbar from '../../components/PublicNavbar';
import PublicFooter from '../../components/PublicFooter';
import Breadcrumbs from '../../components/Breadcrumbs';
import { ChannelButtons } from '../../components/ChannelLinks';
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
 * an obsidian hero band with the geometric pattern, a "more tools"
 * grid and footer. Design only — no behaviour lives here.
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
  const current = TOOLS.find((t) => t.slug === currentSlug);
  return (
    <div className="tool-page font-sans">
      <Seo title={title} description={description} path={path} />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: 'Free Tools', path: '/tools' },
            { label: title },
          ]}
        />

        {/* Hero band */}
        <div className="tool-hero mt-6 px-6 py-10 text-center sm:px-10 sm:py-14">
          <span className="tool-eyebrow">{eyebrow}</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-5xl">
            {title}
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            {intro}
          </p>
          {current && (
            <img
              src={current.image}
              alt={current.imageAlt}
              loading="lazy"
              className="mx-auto mt-8 aspect-[21/9] w-full max-w-3xl rounded-3xl object-cover shadow-lg"
            />
          )}
        </div>

        <div className="tool-fade-up mt-10">{children}</div>

        {/* More tools */}
        <section className="mt-20">
          <div className="text-center">
            <span className="tool-eyebrow">Keep Exploring</span>
            <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
              More Free Tools
            </h2>
            <p className="tool-muted mt-2 text-sm">
              Free for everyone — no sign-up, no payment.
            </p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((tool) => {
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
                  <span className="tool-muted mt-1 block flex-1 text-sm leading-relaxed">
                    {tool.short}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold tool-emerald-text">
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

        {/* Free service — the Quran reader, not a sales CTA: the academy
            is not teaching yet, so the free services are the product. */}
        <section className="tool-hero mt-16 px-6 py-10 text-center sm:px-10 sm:py-12">
          <span className="tool-eyebrow">Free for Everyone</span>
          <h2 className="font-display mt-4 text-2xl font-bold md:text-3xl">
            Read the Quran, Free
          </h2>
          <div className="tool-gold-rule mt-5" />
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70">
            All 114 surahs with Arabic, English translation and audio — free
            to read, listen and keep coming back to.
          </p>
          <Link to="/quran" className="btn-gold mt-7">
            Open the Quran Reader
          </Link>
        </section>

        {/* Channel buttons — tool visitors become channel followers. */}
        <section className="mt-16 text-center">
          <ChannelButtons variant="light" align="center" />
          <p className="tool-muted mt-4 text-sm">
            Daily reminders and Quranic teachings on every platform.
          </p>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ToolLayout;

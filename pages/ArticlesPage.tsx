import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Seo } from '../components/Seo';
import { ARTICLES, FEATURED_ARTICLES, type Article } from '../data/articles';

/**
 * /articles — the blog. Free learning content: how to read the Quran,
 * teach children, Tajweed, memorisation and more. No courses, no
 * sign-ups — the articles are the service.
 */
const ArticleCard: React.FC<{ article: Article }> = ({ article }) => (
  <Link to={`/articles/${article.id}`} className="tool-card group p-7">
    <img
      src={article.image}
      alt={article.imageAlt}
      loading="lazy"
      className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover"
    />
    <div className="flex items-center gap-2">
      <span className="tool-label-gold !text-[11px]">{article.category}</span>
      {article.featured && (
        <span className="rounded-full bg-accent-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-accent-700">
          New
        </span>
      )}
    </div>
    <h3 className="font-display mt-4 text-xl font-bold leading-snug">
      {article.title}
    </h3>
    <p className="tool-muted mt-2 flex-1 text-sm leading-relaxed">
      {article.excerpt}
    </p>
    <span className="tool-soft mt-5 flex items-center gap-2 text-xs font-bold">
      <Clock size={13} /> {article.readTime} · {article.date}
    </span>
    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
      Read article
      <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
    </span>
  </Link>
);

const ArticlesPage: React.FC = () => {
  const older = ARTICLES.filter((a) => !a.featured);
  return (
    <div className="tool-page font-sans">
      <Seo
        title="Blog — Learn the Quran, Tajweed, Hifz & Islamic Parenting"
        description="Free articles from Mohammadi Academy: how to learn to read the Quran in Arabic, teach your child the Quran at home, Tajweed made simple, memorising the Quran as a busy adult, and the virtues of Surah Al-Kahf and Surah Al-Mulk."
        path="/articles"
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Hero */}
        <div className="tool-hero px-6 py-12 text-center sm:px-10 sm:py-16">
          <span className="tool-eyebrow">Free Learning</span>
          <h1 className="font-display mt-5 text-4xl font-bold leading-tight md:text-6xl">
            Blog &amp; Articles
          </h1>
          <div className="tool-gold-rule mt-6" />
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base">
            Practical, honest guides for learning the Quran — reading,
            Tajweed, memorisation, teaching your children — written to be
            used, not just read. Free for everyone, no sign-up.
          </p>
        </div>

        {/* Latest articles */}
        <section className="mt-14">
          <div className="flex items-end justify-between gap-4">
            <div>
              <span className="tool-eyebrow">Latest</span>
              <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
                Start here
              </h2>
            </div>
            <span className="tool-soft hidden text-sm font-bold sm:block">
              {FEATURED_ARTICLES.length} new guides
            </span>
          </div>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {FEATURED_ARTICLES.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>

        {/* More reading */}
        {older.length > 0 && (
          <section className="mt-16">
            <span className="tool-eyebrow">More Reading</span>
            <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">
              Reflections &amp; guidance
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {older.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          </section>
        )}

        {/* Free tools note */}
        <section className="tool-hero mt-16 px-6 py-10 text-center sm:px-10 sm:py-12">
          <span className="tool-eyebrow">Free for Everyone</span>
          <h2 className="font-display mt-4 text-2xl font-bold md:text-3xl">
            Put it into practice
          </h2>
          <div className="tool-gold-rule mt-5" />
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/70">
            Every guide on this page pairs with a free tool — the Quran
            reader, verse search, prayer times, Tasbih counter and more.
            Use them as you learn.
          </p>
          <Link to="/tools" className="btn-gold mt-7">
            <BookOpen size={15} /> Explore the Free Tools
          </Link>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
};

export default ArticlesPage;

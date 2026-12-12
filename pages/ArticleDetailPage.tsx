import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Clock, Quote } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import Breadcrumbs from '../components/Breadcrumbs';
import { ChannelButtons } from '../components/ChannelLinks';
import { Seo } from '../components/Seo';
import { ARTICLES, getArticle } from '../data/articles';

/**
 * /articles/:id — a single blog article. Emerald design, structured
 * sections, a quote block, links to the free tools that help with the
 * topic, and related articles. No course or teacher CTAs: the academy
 * is not teaching yet, so the articles are free learning content.
 */
const ArticleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const article = getArticle(id);

  if (!article) {
    return (
      <div className="tool-page font-sans">
        <Seo
          title="Article Not Found"
          description="This article does not exist at Mohammadi Online Quran Academy. Read our articles on the Quran, Tajweed, Hifz and Islamic Studies."
          path={id ? `/articles/${id}` : '/articles'}
          type="article"
          noindex
        />
        <PublicNavbar />
        <main className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <h1 className="font-display text-3xl font-bold">Article Not Found</h1>
          <p className="tool-muted mt-3 text-sm">
            This article does not exist — it may have moved.
          </p>
          <Link to="/articles" className="btn-emerald mt-8">
            Back to Articles
          </Link>
        </main>
        <PublicFooter />
      </div>
    );
  }

  const related = ARTICLES.filter((a) => a.id !== article.id).slice(0, 3);

  return (
    <div className="tool-page font-sans">
      <Seo
        title={article.title}
        description={article.excerpt}
        path={`/articles/${article.id}`}
        type="article"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.excerpt,
          author: { '@type': 'Organization', name: article.author },
          publisher: {
            '@type': 'Organization',
            name: 'Mohammadi Academy',
            url: 'https://mohammadiacademy.org/',
          },
          datePublished: new Date(article.date).toISOString().slice(0, 10),
          mainEntityOfPage: `https://mohammadiacademy.org/articles/${article.id}`,
        }}
      />
      <PublicNavbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Breadcrumbs
          items={[
            { label: 'Home', path: '/' },
            { label: 'Articles', path: '/articles' },
            { label: article.title },
          ]}
        />

        <article className="mx-auto mt-8 max-w-3xl">
          {/* Header */}
          <div className="text-center">
            <span className="tool-eyebrow">{article.category}</span>
            <h1 className="font-display mt-5 text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
              {article.title}
            </h1>
            <p className="tool-muted mx-auto mt-5 max-w-2xl text-base leading-relaxed">
              {article.excerpt}
            </p>
            <p className="tool-soft mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} /> {article.readTime}
              </span>
              <span>{article.date}</span>
              <span>{article.author}</span>
            </p>
            <div className="tool-gold-rule mt-7" />
          </div>
          <img
            src={article.image}
            alt={article.imageAlt}
            loading="lazy"
            className="mt-10 aspect-[16/9] w-full rounded-3xl object-cover shadow-lg"
          />

          {/* Quote */}
          {article.quote && (
            <blockquote className="tool-result mt-10 px-6 py-6 sm:px-8">
              <Quote size={22} className="tool-gold" aria-hidden="true" />
              <p className="font-display mt-3 text-xl italic leading-relaxed sm:text-2xl">
                “{article.quote.text}”
              </p>
              <cite className="tool-soft mt-3 block text-xs font-bold not-italic">
                — {article.quote.source}
              </cite>
            </blockquote>
          )}

          {/* Sections */}
          <div className="mt-10 space-y-10">
            {article.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-2xl font-bold">
                  {section.heading}
                </h2>
                <div className="gold-rule mt-3 !ml-0" />
                {section.body.map((paragraph, i) => (
                  <p
                    key={i}
                    className="mt-4 text-base leading-relaxed tool-muted"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
          </div>

          {/* Free tools that help */}
          {article.tools.length > 0 && (
            <section className="tool-panel mt-14 p-7 sm:p-8">
              <span className="tool-eyebrow">Free Tools That Help</span>
              <h2 className="font-display mt-3 text-xl font-bold">
                Use these as you learn
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {article.tools.map((tool) => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    className="tool-card group !rounded-2xl p-5"
                  >
                    <span className="flex items-center gap-2 text-sm font-bold">
                      <BookOpen size={16} className="tool-emerald-text" />
                      {tool.label}
                    </span>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold tool-emerald-text">
                      Open it free
                      <ArrowRight
                        size={13}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Related articles */}
        {related.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl">
            <div className="text-center">
              <span className="tool-eyebrow">Keep Reading</span>
              <h2 className="font-display mt-4 text-2xl font-bold sm:text-3xl">
                More from the blog
              </h2>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to={`/articles/${rel.id}`}
                  className="tool-card group p-6"
                >
                  <img
                    src={rel.image}
                    alt={rel.imageAlt}
                    loading="lazy"
                    className="mb-5 aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                  <span className="tool-label-gold">{rel.category}</span>
                  <span className="font-display mt-3 block text-lg font-bold leading-snug">
                    {rel.title}
                  </span>
                  <span className="tool-muted mt-2 block flex-1 text-sm leading-relaxed">
                    {rel.excerpt}
                  </span>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold tool-emerald-text">
                    Read article
                    <ArrowRight
                      size={15}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Channel buttons — article readers become channel followers. */}
        <section className="mx-auto mt-16 max-w-5xl text-center">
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

export default ArticleDetailPage;

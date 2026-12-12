import React, { useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { ACADEMY_PAGE_URL } from '../components/FacebookVideos';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ArrowRight, BookOpen, Clock, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { TOOLS } from './tools/toolsData';
import { ARTICLES, FEATURED_ARTICLES } from '../data/articles';

const HomePage: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const { user } = useAuth();

  // Hero search — searches the free tools, the Quran reader and the
  // articles. No courses: the academy is not teaching yet.
  type HeroResult = { kind: 'tool' | 'article'; title: string; sub: string; path: string };
  const [heroSearch, setHeroSearch] = useState('');
  const [heroResults, setHeroResults] = useState<HeroResult[]>([]);
  const [heroSearched, setHeroSearched] = useState(false);

  const heroSearchPlaceholder = t?.nav.searchPlaceholder || 'Search free tools & articles (e.g. Prayer Times, Tajweed)';

  const heroSearchIndex = useMemo<HeroResult[]>(
    () => [
      ...TOOLS.map((tool) => ({ kind: 'tool' as const, title: tool.title, sub: tool.short, path: tool.path })),
      { kind: 'tool' as const, title: 'Read the Quran', sub: 'All 114 surahs with Arabic, translation and audio', path: '/quran' },
      ...ARTICLES.map((a) => ({ kind: 'article' as const, title: a.title, sub: a.excerpt, path: `/articles/${a.id}` })),
    ],
    []
  );

  const heroTopicSuggestions = ['Prayer Times', 'Qibla', 'Zakat', 'Tajweed', 'Hifz', 'Quran'];

  useEffect(() => {
    if (!t) return;
    document.documentElement.dir = t.dir;
    document.documentElement.lang = language;
  }, [language, t]);

  if (!t) {
    return (
      <div style={{ color: '#071A16', padding: '20px', textAlign: 'center' }}>
        <h2>Error: Translations not loaded</h2>
      </div>
    );
  }

  const handleHeroSearch = (queryOverride?: string) => {
    const query = (queryOverride ?? heroSearch).trim();
    if (!query) return;
    const q = query.toLowerCase();
    const words = q.split(' ').filter((w) => w.length > 2);
    const matched = heroSearchIndex
      .filter((item) => {
        const text = `${item.title} ${item.sub}`.toLowerCase();
        return words.length > 0 ? words.some((w) => text.includes(w)) : text.includes(q);
      })
      .slice(0, 5);
    setHeroResults(matched);
    setHeroSearched(true);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <PublicNavbar />

      {/* Admin floating badge — only visible to admins */}
      {user?.role === 'admin' && (
        <a
          href="/admin"
          className="fixed bottom-6 right-6 z-[9999] flex items-center gap-2 px-4 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white text-sm font-bold rounded-2xl shadow-2xl transition-all hover:scale-105"
          title="Admin Dashboard"
        >
          <ShieldCheck size={16} />
          Admin Dashboard
        </a>
      )}

      {/* Hero — deep emerald-obsidian with a subtle CSS-only geometric lattice */}
      <header className="relative overflow-hidden bg-[#071A16] text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(200,155,60,0.07) 0 1px, transparent 1px 56px), repeating-linear-gradient(-45deg, rgba(200,155,60,0.07) 0 1px, transparent 1px 56px), repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 112px), repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 112px)',
          }}
        />
        <div aria-hidden="true" className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#0E745E]/25 blur-[120px]" />
        <div aria-hidden="true" className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#C89B3C]/15 blur-[120px]" />

        <div className="relative max-w-7xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-2 gap-14 items-center">
          <div className="space-y-7 hero-dark">
            <span className="eyebrow !text-[#E5B85B]">{t.name}</span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.15]">
              Free Islamic tools, Quran reading &amp; learning — for every Muslim, everywhere
            </h1>
            <div className="h-px w-24 bg-[#C89B3C]" />
            <p className="text-lg text-white/75 leading-relaxed max-w-xl">
              {t.heroSub}
            </p>
            {t.mission && (
              <div className="border-l-2 border-[#C89B3C] bg-[#C89B3C]/10 rounded-r-2xl px-6 py-5 max-w-xl">
                <p className="text-base text-[#E5B85B] italic leading-relaxed">
                  {t.mission}
                </p>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/tools" className="btn-emerald inline-flex items-center justify-center gap-2 rounded-full bg-[#0E745E] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#0A5948] transition-colors">
                Explore free tools <ArrowRight size={16} />
              </Link>
              <Link to="/quran" className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition-colors">
                Read the Quran
              </Link>
            </div>
            {/* Value pillars */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-white/75">
              <span className="flex items-center gap-2"><Sparkles size={15} className="text-[#E5B85B]" /> 100% free — no sign-up</span>
              <span className="flex items-center gap-2"><BookOpen size={15} className="text-[#E5B85B]" /> Read the whole Quran online</span>
              <span className="flex items-center gap-2"><Clock size={15} className="text-[#E5B85B]" /> Prayer times, Qibla &amp; Zakat</span>
            </div>
          </div>

          {/* Right column: find a free tool or article */}
          <div className="relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-[#C89B3C]/40 bg-white text-[#071A16]">
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#0E745E] font-bold">Free for everyone</p>
                    <h3 className="font-display text-xl font-bold mt-1">Find a free tool or article</h3>
                    <p className="text-xs text-[#071A16]/60 mt-0.5">Prayer times, Qibla, Zakat, Tajweed guides &amp; more</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E745E]/10 text-[#0E745E] px-3 py-1 text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#0E745E] animate-pulse" /> Free
                  </span>
                </div>

                <form onSubmit={(e) => { e.preventDefault(); handleHeroSearch(); }} className="mt-6 flex gap-2">
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => { setHeroSearch(e.target.value); setHeroSearched(false); }}
                    placeholder={heroSearchPlaceholder}
                    className="flex-1 min-w-0 px-4 py-3 bg-white border border-[#E5E7EB] rounded-xl text-[#071A16] placeholder:text-[#071A16]/40 focus:border-[#0E745E] focus:outline-none text-sm"
                  />
                  <button
                    type="submit"
                    disabled={!heroSearch.trim()}
                    className="px-5 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-xl font-bold disabled:opacity-50 transition-all flex items-center gap-2 text-sm"
                    aria-label="Search free tools and articles"
                  >
                    <Search size={16} />
                  </button>
                </form>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {heroTopicSuggestions.map(topic => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => { setHeroSearch(topic); handleHeroSearch(topic); }}
                      className="px-2.5 py-1 bg-white border border-[#E5E7EB] rounded-full text-[11px] text-[#071A16]/70 hover:text-[#0E745E] hover:border-[#0E745E]/40 transition-all"
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <Link to="/tools/prayer-times" className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-4 text-center hover:border-[#0E745E]/50 transition-colors">
                    <p className="text-sm font-bold">Prayer Times</p>
                    <p className="text-[11px] text-[#071A16]/60 mt-0.5">Today, for your city</p>
                  </Link>
                  <Link to="/quran" className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-4 text-center hover:border-[#0E745E]/50 transition-colors">
                    <p className="text-sm font-bold">Read Quran</p>
                    <p className="text-[11px] text-[#071A16]/60 mt-0.5">114 surahs + audio</p>
                  </Link>
                  <Link to="/articles/tajweed-rules-made-simple" className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-4 text-center hover:border-[#0E745E]/50 transition-colors">
                    <p className="text-sm font-bold">Tajweed Guide</p>
                    <p className="text-[11px] text-[#071A16]/60 mt-0.5">Rules made simple</p>
                  </Link>
                </div>
              </div>
            </div>

            {/* Search results dropdown below the card */}
            {heroSearched && (
              <div className="mt-4 bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3 shadow-xl">
                {heroResults.length > 0 ? (
                  <div>
                    <p className="text-xs text-[#071A16]/50 font-bold uppercase tracking-wider mb-2">Free tools &amp; articles</p>
                    <div className="space-y-2">
                      {heroResults.map((r) => (
                        <Link
                          key={r.path}
                          to={r.path}
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl hover:border-[#0E745E]/50 transition-all group"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#071A16] truncate">{r.title}</p>
                            <p className="text-xs text-[#071A16]/50 truncate">{r.kind === 'tool' ? 'Free tool' : 'Article'} · {r.sub}</p>
                          </div>
                          <ArrowRight size={14} className="text-[#071A16]/40 group-hover:text-[#0E745E] flex-shrink-0 transition-colors" />
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-3">
                    <p className="text-sm text-[#071A16]/60 mb-3">No matches for &quot;{heroSearch}&quot; — try Prayer Times, Qibla or Tajweed.</p>
                    <Link
                      to="/tools"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-lg text-xs font-bold transition-all"
                    >
                      View all free tools
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Trust bar — what the free service offers */}
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">100% Free</p>
            <p className="text-sm text-[#071A16]/60 mt-1">No sign-up, no payment, ever</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">114 Surahs</p>
            <p className="text-sm text-[#071A16]/60 mt-1">Read the Quran online with audio</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">{TOOLS.length} Free Tools</p>
            <p className="text-sm text-[#071A16]/60 mt-1">For everyday Muslim life</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">4 Languages</p>
            <p className="text-sm text-[#071A16]/60 mt-1">English, Arabic, Persian &amp; Pashto</p>
          </div>
        </div>
      </section>

      {/* The Mohammadi Academy Facebook cover banner. */}
      <section className="max-w-7xl mx-auto px-6 mt-10 relative z-10">
        <a
          href={ACADEMY_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Mohammadi Academy on Facebook"
        >
          <img
            src="/academy-banner.svg"
            alt="Mohammadi Academy — Authentic Islamic Knowledge, Quranic Teachings, Beneficial Reminders and Islamic History. Learn · Reflect · Grow."
            className="w-full h-auto rounded-2xl border border-[#E5E7EB] shadow-xl"
            loading="lazy"
          />
        </a>
      </section>

      {/* Free Islamic Tools — the main topic of the homepage */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="eyebrow">Free for Everyone</span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#071A16] mt-4">Free Islamic tools</h2>
              <div className="tool-gold-rule mt-5 !ml-0" />
              <p className="text-[#071A16]/65 max-w-2xl mt-5">Practical tools for everyday Muslim life — prayer times, Qibla direction, Hijri dates, Zakat, authentic duas, a Tasbih counter, the 99 Names of Allah and more. Free forever, no sign-up and no payment.</p>
            </div>
            <Link to="/tools" className="btn-ghost">
              View all free tools <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOOLS.map(tool => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.slug}
                  to={tool.path}
                  className="tool-card group p-7"
                >
                  <img
                    src={tool.image}
                    alt={tool.imageAlt}
                    loading="lazy"
                    className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover"
                  />
                  <span className="tool-icon-tile">
                    <Icon size={24} />
                  </span>
                  <h3 className="font-display text-xl font-bold leading-snug text-[#071A16] mt-5">{tool.title}</h3>
                  <p className="text-sm text-[#071A16]/65 leading-relaxed mt-2 line-clamp-3 flex-1">{tool.short}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E745E] group-hover:text-[#0A5948]">
                    Use it free <ArrowRight size={13} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Blog & Articles — the homepage's second main topic */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="eyebrow">Free Learning</span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#071A16] mt-4">Blog &amp; Articles</h2>
              <div className="tool-gold-rule mt-5 !ml-0" />
              <p className="text-[#071A16]/65 max-w-2xl mt-5">Practical guides for learning the Quran — reading, Tajweed, memorisation, teaching your children. Written to be used, free for everyone.</p>
            </div>
            <Link to="/articles" className="btn-ghost">
              View all articles <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURED_ARTICLES.map(article => (
              <Link
                key={article.id}
                to={`/articles/${article.id}`}
                className="tool-card group p-7"
              >
                <img
                  src={article.image}
                  alt={article.imageAlt}
                  loading="lazy"
                  className="mb-6 aspect-[16/10] w-full rounded-2xl object-cover"
                />
                <span className="tool-label-gold">{article.category}</span>
                <h3 className="font-display text-xl font-bold leading-snug text-[#071A16] mt-4">{article.title}</h3>
                <p className="text-sm text-[#071A16]/65 leading-relaxed mt-2 line-clamp-3 flex-1">{article.excerpt}</p>
                <span className="mt-4 flex items-center gap-2 text-xs font-bold text-[#071A16]/50">
                  <Clock size={13} /> {article.readTime}
                </span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0E745E] group-hover:text-[#0A5948]">
                  Read article <ArrowRight size={13} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
};

export default HomePage;

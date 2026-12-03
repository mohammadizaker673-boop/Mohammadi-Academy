import React, { useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { ACADEMY_PAGE_URL } from '../components/FacebookVideos';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, ArrowRight, BookOpen, Users, Award, Sparkles, Globe, ShieldCheck, CalendarClock, Clock } from 'lucide-react';
import { courses } from '../data/courses';
import { getCourseDetailPath } from '../utils/courseRouting';
import { TOOLS } from './tools/toolsData';
import { FEATURED_ARTICLES } from '../data/articles';
import { generateAIText, hasOpenRouterApiKey } from '../services/aiService';

const HomePage: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const { user } = useAuth();

  // Hero AI search state
  const [heroSearch, setHeroSearch] = useState('');
  const [heroResults, setHeroResults] = useState<typeof courses>([]);
  const [aiCourse, setAiCourse] = useState<{ title: string; description: string; modules: string[]; duration: string; level: string } | null>(null);
  const [heroSearching, setHeroSearching] = useState(false);
  const [heroSearched, setHeroSearched] = useState(false);

  const heroSearchPlaceholder = t?.nav.searchPlaceholder || 'What do you want to learn? (e.g., Quran, Arabic)';
  const heroSearchTitle = heroSearchPlaceholder.includes('(')
    ? heroSearchPlaceholder.split('(')[0].trim()
    : heroSearchPlaceholder;

  const heroTopicSuggestions = useMemo(() => {
    const localizedTopics: Record<string, string[]> = {
      en: ['Quran', 'Arabic', 'Tajweed', 'Python', 'Islamic Studies', 'English'],
      ar: ['القرآن', 'العربية', 'التجويد', 'بايثون', 'الدراسات الإسلامية', 'الإنجليزية'],
      fa: ['قرآن', 'عربی', 'تجوید', 'پایتون', 'مطالعات اسلامی', 'انگلیسی'],
      ps: ['قرآن', 'عربي', 'تجوید', 'پایتون', 'اسلامي زده کړې', 'انګلیسي']
    };

    return localizedTopics[language] || localizedTopics.en;
  }, [language]);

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

  const handleHeroSearch = async () => {
    const query = heroSearch.trim();
    if (!query) return;
    setHeroSearching(true);
    setHeroSearched(false);
    setAiCourse(null);

    // 1. Search existing courses
    const q = query.toLowerCase();
    const matched = courses.filter(c => {
      const text = [c.title, c.titleArabic, c.description, c.category, c.targetAudience, ...(c.learningOutcomes?.map(o => o.description) || [])].join(' ').toLowerCase();
      return q.split(' ').some(word => word.length > 2 && text.includes(word));
    }).slice(0, 4);
    setHeroResults(matched);

    // 2. If no/few matches and AI is available, generate a custom course
    if (matched.length < 2 && hasOpenRouterApiKey()) {
      try {
        const raw = await generateAIText({
          messages: [
            { role: 'system', content: 'You are an educational course designer for Mohammadi Academy. Given a topic, create a short course outline. Return ONLY valid JSON with keys: title (string), description (1-2 sentences), modules (array of 5-6 module title strings), duration (e.g. "4 weeks"), level (beginner/intermediate/advanced). No markdown fences.' },
            { role: 'user', content: `Create a course outline for someone who wants to learn: "${query}"` },
          ],
          maxTokens: 600,
          temperature: 0.5,
          jsonMode: true,
        });
        const parsed = JSON.parse(raw.replace(/```json?/gi, '').replace(/```/g, '').trim());
        setAiCourse(parsed);
      } catch {
        // Silently fail — we still show existing results
      }
    }
    setHeroSearching(false);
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
          <div className="space-y-7">
            <span className="eyebrow !text-[#E5B85B]">{t.name}</span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.15]">
              Learn Quran, Tajweed &amp; Sacred Knowledge — Live 1-on-1 With Ijazah-Certified Teachers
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
              <Link to="/start" className="btn-emerald inline-flex items-center justify-center gap-2 rounded-full bg-[#0E745E] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#0A5948] transition-colors">
                Book Your Free Trial <ArrowRight size={16} />
              </Link>
              <Link to="/courses" className="btn-ghost inline-flex items-center justify-center gap-2 rounded-full border border-white/30 px-7 py-3.5 text-sm font-bold text-white hover:bg-white/10 transition-colors">
                Explore Programs
              </Link>
            </div>
            {/* Value pillars */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-white/75">
              <span className="flex items-center gap-2"><Users size={15} className="text-[#E5B85B]" /> Male &amp; Female Teachers</span>
              <span className="flex items-center gap-2"><Globe size={15} className="text-[#E5B85B]" /> English, Arabic, Persian, Pashto &amp; Urdu</span>
              <span className="flex items-center gap-2"><Award size={15} className="text-[#E5B85B]" /> Live Parent Progress Dashboard</span>
            </div>
          </div>

          {/* Right column: sample dashboard preview + hero AI search */}
          <div className="relative">
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-[#C89B3C]/40 bg-white text-[#071A16]">
              <div className="p-6 sm:p-7">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.25em] text-[#0E745E] font-bold">Sample dashboard preview</p>
                    <h3 className="font-display text-xl font-bold mt-1">Sample Learner</h3>
                    <p className="text-xs text-[#071A16]/60 mt-0.5">Quran with Tajweed · Growth Plan</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E745E]/10 text-[#0E745E] px-3 py-1 text-xs font-bold">
                    <span className="w-2 h-2 rounded-full bg-[#0E745E] animate-pulse" /> Live
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-semibold flex items-center gap-2"><BookOpen size={15} className="text-[#0E745E]" /> Juz progress</span>
                      <span className="font-bold text-[#0E745E]">Juz 12 of 30 · 40%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#071A16]/10 overflow-hidden">
                      <div className="h-full w-[40%] rounded-full bg-[#0E745E]" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-4">
                      <p className="text-xs text-[#071A16]/60 font-semibold uppercase tracking-wider">Tajweed score</p>
                      <p className="font-display text-3xl font-bold text-[#0E745E] mt-1">92%</p>
                      <p className="text-xs text-[#071A16]/60 mt-0.5">Last assessment · sample</p>
                    </div>
                    <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF8F3] p-4">
                      <p className="text-xs text-[#071A16]/60 font-semibold uppercase tracking-wider flex items-center gap-1.5"><CalendarClock size={13} /> Next live class</p>
                      <p className="font-display text-3xl font-bold text-[#071A16] mt-1">18h 24m</p>
                      <p className="text-xs text-[#071A16]/60 mt-0.5">Tomorrow · 4:00 PM PKT</p>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-[#071A16] text-white p-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold">Surah Al-Mulk · Ayahs 1–12</p>
                      <p className="text-xs text-white/60 mt-0.5">Revision due before your next class</p>
                    </div>
                    <span className="text-xs font-bold text-[#E5B85B] whitespace-nowrap">Sample data</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#E5E7EB] bg-[#FAF8F3] p-6">
                <h3 className="font-display text-base font-bold mb-3">{heroSearchTitle}</h3>
                <form onSubmit={(e) => { e.preventDefault(); handleHeroSearch(); }} className="flex gap-2">
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => { setHeroSearch(e.target.value); setHeroSearched(false); }}
                    placeholder={heroSearchPlaceholder}
                    className="flex-1 min-w-0 px-4 py-3 bg-white border border-[#E5E7EB] rounded-xl text-[#071A16] placeholder:text-[#071A16]/40 focus:border-[#0E745E] focus:outline-none text-sm"
                  />
                  <button
                    type="submit"
                    disabled={heroSearching || !heroSearch.trim()}
                    className="px-5 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-xl font-bold disabled:opacity-50 transition-all flex items-center gap-2 text-sm"
                  >
                    {heroSearching ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                  </button>
                </form>
                {!heroSearched && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {heroTopicSuggestions.map(topic => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => { setHeroSearch(topic); }}
                        className="px-2.5 py-1 bg-white border border-[#E5E7EB] rounded-full text-[11px] text-[#071A16]/70 hover:text-[#0E745E] hover:border-[#0E745E]/40 transition-all"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Search results dropdown below the card */}
            {heroSearched && (
              <div className="mt-4 bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3 shadow-xl">
                {heroResults.length > 0 && (
                  <div>
                    <p className="text-xs text-[#071A16]/50 font-bold uppercase tracking-wider mb-2">Matching Courses</p>
                    <div className="space-y-2">
                      {heroResults.map(c => (
                        <Link
                          key={c.id}
                          to={getCourseDetailPath(c.id)}
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl hover:border-[#0E745E]/50 transition-all group"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#071A16] truncate">{c.title}</p>
                            <p className="text-xs text-[#071A16]/50 truncate">{c.category.replace('-', ' ')} · {c.level}</p>
                          </div>
                          <ArrowRight size={14} className="text-[#071A16]/40 group-hover:text-[#0E745E] flex-shrink-0 transition-colors" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {aiCourse && (
                  <div className="bg-[#0E745E]/[0.06] border border-[#0E745E]/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={14} className="text-[#0E745E]" />
                      <p className="text-xs text-[#0E745E] font-bold uppercase tracking-wider">AI-Generated Course</p>
                    </div>
                    <h4 className="text-base font-bold text-[#071A16] mb-1">{aiCourse.title}</h4>
                    <p className="text-xs text-[#071A16]/70 mb-3">{aiCourse.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-white border border-[#E5E7EB] rounded-full text-[10px] text-[#071A16]/70">{aiCourse.duration}</span>
                      <span className="px-2 py-0.5 bg-white border border-[#E5E7EB] rounded-full text-[10px] text-[#071A16]/70">{aiCourse.level}</span>
                      <span className="px-2 py-0.5 bg-white border border-[#E5E7EB] rounded-full text-[10px] text-[#071A16]/70">{aiCourse.modules.length} modules</span>
                    </div>
                    <div className="space-y-1 mb-3">
                      {aiCourse.modules.slice(0, 4).map((m, i) => (
                        <p key={i} className="text-xs text-[#071A16]/60 flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-[#0E745E]/15 text-[#0E745E] flex items-center justify-center text-[9px] font-bold flex-shrink-0">{i + 1}</span>
                          {m}
                        </p>
                      ))}
                      {aiCourse.modules.length > 4 && (
                        <p className="text-xs text-[#071A16]/40">+{aiCourse.modules.length - 4} more modules</p>
                      )}
                    </div>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-lg text-xs font-bold transition-all"
                    >
                      Browse Our Courses
                    </Link>
                  </div>
                )}

                {heroResults.length === 0 && !aiCourse && (
                  <div className="text-center py-3">
                    <p className="text-sm text-[#071A16]/60 mb-3">No exact matches found for &quot;{heroSearch}&quot;</p>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-lg text-xs font-bold transition-all"
                    >
                      Browse All Courses
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Trust bar */}
      <section className="bg-white border-b border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">Ijazah-Certified</p>
            <p className="text-sm text-[#071A16]/60 mt-1">Instructors</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">5+ Languages</p>
            <p className="text-sm text-[#071A16]/60 mt-1">English, Arabic, Persian, Pashto &amp; Urdu</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">1-on-1</p>
            <p className="text-sm text-[#071A16]/60 mt-1">Gender-Separated Classes</p>
          </div>
          <div className="text-center lg:text-left">
            <p className="font-display text-2xl font-bold text-[#071A16]">Verified</p>
            <p className="text-sm text-[#071A16]/60 mt-1">Milestone Certificates</p>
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

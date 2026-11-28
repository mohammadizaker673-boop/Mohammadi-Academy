import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TRANSLATIONS, PHONE_NUMBER } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import LanguageSelector from '../components/LanguageSelector';
import LogoLink from '../components/LogoLink';
import ThemeToggle from '../components/ThemeToggle';
import { LatestFacebookSection, ACADEMY_POSTS, ACADEMY_PAGE_URL } from '../components/FacebookVideos';
import { FooterSocialLinks } from '../components/FooterSocialLinks';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, Menu, X, Sparkles, Loader2, ArrowRight, BookOpen, Users, Award } from 'lucide-react';
import { courses } from '../data/courses';
import { getCourseDetailPath } from '../utils/courseRouting';
import NoorBackground from '../components/NoorBackground';
import { generateAIText, hasOpenRouterApiKey } from '../services/aiService';

const HomePage: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [exploreOpen, setExploreOpen] = useState(false);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const exploreRef = useRef<HTMLDivElement>(null);

  // Hero AI search state
  const [heroSearch, setHeroSearch] = useState('');
  const [heroResults, setHeroResults] = useState<typeof courses>([]);
  const [aiCourse, setAiCourse] = useState<{ title: string; description: string; modules: string[]; duration: string; level: string } | null>(null);
  const [heroSearching, setHeroSearching] = useState(false);
  const [heroSearched, setHeroSearched] = useState(false);

  const heroSearchPlaceholder = t.nav.searchPlaceholder || 'What do you want to learn? (e.g., Quran, Arabic)';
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

  if (!t) {
    return (
      <div style={{ color: 'white', padding: '20px', textAlign: 'center' }}>
        <h2>Error: Translations not loaded</h2>
      </div>
    );
  }

  const exploreCategories = useMemo(
    () => [
      { value: 'quran', label: t.exploreCategories?.quran || 'Quran & Tajweed' },
      { value: 'islamic-studies', label: t.exploreCategories?.islamicStudies || 'Islamic Studies' },
      { value: 'language-learning', label: t.exploreCategories?.languages || 'Languages' },
      { value: 'artificial-intelligence', label: t.exploreCategories?.ai || 'Artificial Intelligence' },
      { value: 'information-technology', label: t.exploreCategories?.it || 'Information Technology' },
      { value: 'science', label: t.exploreCategories?.science || 'Science' },
      { value: 'general-knowledge', label: t.exploreCategories?.generalKnowledge || 'General Knowledge' },
      { value: 'life-skills', label: t.exploreCategories?.lifeSkills || 'Life Skills' },
      { value: 'digital-skills', label: t.exploreCategories?.digitalSkills || 'Digital Skills' }
    ],
    [language, t]
  );

  const exploreGroups = useMemo(() => {
    return exploreCategories
      .map(category => ({
        ...category,
        courses: courses.filter(course => course.category === category.value)
      }))
      .filter(group => group.courses.length > 0);
  }, [exploreCategories]);

  const featuredCourses = useMemo(() => courses.slice(0, 3), []);

  useEffect(() => {
    document.documentElement.dir = t.dir;
    document.documentElement.lang = language;
  }, [language, t.dir]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exploreRef.current && !exploreRef.current.contains(event.target as Node)) {
        setExploreOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExploreOpen(false);
      }
    };

    if (exploreOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [exploreOpen]);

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
    <>
      {/* Noor Divine Light Animation */}
      <NoorBackground />

      {/* Admin floating badge — only visible to admins */}
      {user?.role === 'admin' && (
        <a
          href="/admin"
          className="fixed bottom-6 right-6 z-[9999] flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-500 hover:to-orange-400 text-white text-sm font-black rounded-2xl shadow-2xl shadow-red-900/50 transition-all hover:scale-105"
          title="Admin Dashboard"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          Admin Dashboard
        </a>
      )}

      {/* Background Decorative Mandala — subtle */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0 overflow-hidden flex items-center justify-center">
         <div className="w-[120vw] h-[120vw] border-[1px] border-white/40 rounded-full flex items-center justify-center">
            <div className="w-[100vw] h-[100vw] border-[1px] border-white/30 rounded-full flex items-center justify-center rotate-45">
               <div className="w-[80vw] h-[80vw] border-[1px] border-white/20 rounded-full"></div>
            </div>
         </div>
      </div>

      {/* Navbar — navy glass, gold accents */}
      <nav className="fixed top-0 w-full z-50 bg-[#0C0D30]/85 backdrop-blur-2xl border-b border-accent-500/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] flex items-center justify-between gap-4">
          {/* Left: Logo + Desktop nav links */}
          <div className="flex items-center gap-5">
            <LogoLink />
            <div ref={exploreRef} className="hidden lg:block">
              <button
                type="button"
                onClick={() => setExploreOpen(prev => !prev)}
                className="text-slate-300 hover:text-accent-300 transition-colors text-[11px] font-bold uppercase tracking-[0.2em]"
                aria-haspopup="true"
                aria-expanded={exploreOpen}
              >
                {t.nav.explore}
              </button>
              {exploreOpen && (
                <div className="fixed top-[72px] left-6 md:left-8 w-[720px] max-w-[92vw] max-h-[calc(100vh-100px)] rounded-2xl border border-accent-500/25 bg-[#0C0D30]/95 shadow-2xl backdrop-blur-2xl z-50 p-5 overflow-y-auto">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-accent-400">{t.nav.exploreSubjects}</p>
                      <h3 className="font-display text-xl font-bold text-white mt-1">{t.nav.findPath}</h3>
                    </div>
                    <Link
                      to="/courses"
                      onClick={() => setExploreOpen(false)}
                      className="text-xs font-bold uppercase tracking-[0.2em] text-accent-300 hover:text-white"
                    >
                      {t.nav.viewAllCourses}
                    </Link>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {exploreGroups.map(group => (
                      <div key={group.value} className="rounded-xl border border-white/10 bg-white/5 p-3">
                        <Link
                          to={`/courses?category=${group.value}`}
                          onClick={() => setExploreOpen(false)}
                          className="flex items-center justify-between mb-3"
                        >
                          <span className="text-sm font-bold text-white">{group.label}</span>
                          <span className="text-[10px] uppercase tracking-wider text-slate-400">{group.courses.length} {t.nav.courses_label}</span>
                        </Link>
                        <div className="space-y-2">
                          {group.courses.slice(0, 4).map(course => (
                            <Link
                              key={course.id}
                              to={getCourseDetailPath(course.id)}
                              onClick={() => setExploreOpen(false)}
                              className="block text-sm text-slate-300 hover:text-white transition-colors"
                            >
                              {course.title}
                            </Link>
                          ))}
                        </div>
                        {group.courses.length > 4 && (
                          <Link
                            to={`/courses?category=${group.value}`}
                            onClick={() => setExploreOpen(false)}
                            className="mt-3 inline-flex text-[10px] font-bold uppercase tracking-[0.2em] text-accent-300 hover:text-white"
                          >
                            {t.nav.seeMore}
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Link
              to="/start"
              className="hidden lg:block text-slate-300 hover:text-accent-300 transition-colors text-[11px] font-bold uppercase tracking-[0.2em]"
            >
              {t.nav.startLearning}
            </Link>
            <Link
              to="/store"
              className="hidden lg:block text-slate-300 hover:text-accent-300 transition-colors text-[11px] font-bold uppercase tracking-[0.2em]"
            >
              {t.nav.knowledgeStore}
            </Link>
            <Link
              to="/meetings"
              className="hidden lg:block text-slate-300 hover:text-accent-300 transition-colors text-[11px] font-bold uppercase tracking-[0.2em]"
            >
              Meetings
            </Link>
          </div>

          {/* Center: Search - desktop only */}
          <div className="hidden lg:flex justify-center flex-1 max-w-2xl mx-auto">
            <form
              className="relative w-full max-w-2xl"
              onSubmit={(event) => {
                event.preventDefault();
                const trimmed = searchTerm.trim();
                if (trimmed) {
                  navigate(`/courses?q=${encodeURIComponent(trimmed)}`);
                  setShowSearchSuggestions(false);
                } else {
                  navigate('/courses');
                }
              }}
            >
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setShowSearchSuggestions(e.target.value.length > 0);
                }}
                onFocus={() => setShowSearchSuggestions(searchTerm.length > 0)}
                onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 200)}
                placeholder={t.nav.searchPlaceholder}
                aria-label="Search courses"
                className="w-full px-6 py-3 pr-12 bg-white/[0.07] border border-white/15 rounded-full text-white placeholder:text-slate-400 focus:border-accent-500/60 focus:outline-none transition-all"
              />
              <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />

              {/* Search suggestions dropdown */}
              {showSearchSuggestions && searchTerm.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-[#0C0D30]/95 border border-accent-500/25 rounded-xl shadow-xl z-40 p-4 max-h-64 overflow-y-auto backdrop-blur-xl">
                  <p className="text-xs text-slate-400 mb-3 uppercase tracking-wider">{t.nav.quickResults} "{searchTerm}"</p>
                  <div className="space-y-2">
                    {courses.filter(c => {
                      const searchText = `${c.title} ${c.titleArabic || ''} ${c.description} ${c.category}`.toLowerCase();
                      return searchTerm.toLowerCase().split(' ').every(term => searchText.includes(term));
                    }).slice(0, 5).map(course => (
                      <Link
                        key={course.id}
                        to={getCourseDetailPath(course.id)}
                        onClick={() => setShowSearchSuggestions(false)}
                        className="block px-3 py-2 text-sm text-slate-300 hover:text-white hover:bg-white/10 rounded transition-colors"
                      >
                        <span className="font-semibold">{course.title}</span>
                        {course.titleArabic && <span className="text-xs text-slate-500 ml-2">• {course.titleArabic}</span>}
                      </Link>
                    ))}
                  </div>
                  <button
                    type="submit"
                    className="w-full mt-3 px-4 py-2 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded text-sm font-bold transition-colors"
                  >
                    {t.nav.viewAllResults} "{searchTerm}"
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Right: Auth buttons (desktop) + Theme/Language + Hamburger */}
          <div className="flex items-center gap-3">
            {/* Desktop auth buttons */}
            <div className="hidden lg:flex items-center gap-3">
            {/* Login/Dashboard Button */}
            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student'}
                  className="px-5 py-2.5 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded-full text-[11px] font-bold uppercase tracking-wider shadow-lg shadow-accent-500/25 transition-all"
                >
                  {t.nav.dashboard}
                </Link>
                <button
                  onClick={() => logout()}
                  className="px-4 py-2.5 border border-white/20 bg-white/5 hover:border-accent-500/50 text-white rounded-full text-[11px] font-bold uppercase tracking-wider transition-all"
                >
                  {t.nav.logout}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="px-4 py-2.5 border border-white/20 bg-white/5 hover:border-accent-500/50 text-white rounded-full text-[11px] font-bold uppercase tracking-wider transition-all"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded-full text-[11px] font-bold uppercase tracking-wider shadow-lg shadow-accent-500/25 transition-all"
                >
                  {t.nav.signUp}
                </Link>
              </div>
            )}
            </div>
            <ThemeToggle />
            <LanguageSelector />
            {/* Hamburger button — mobile only */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="lg:hidden p-2 text-slate-300 hover:text-white transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile slide-down menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#0C0D30]/95 backdrop-blur-2xl border-t border-accent-500/20 animate-in slide-in-from-top-2 duration-200">
            <div className="max-w-7xl mx-auto px-4 py-5 space-y-4">
              {/* Mobile search */}
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  const trimmed = searchTerm.trim();
                  if (trimmed) navigate(`/courses?q=${encodeURIComponent(trimmed)}`);
                  else navigate('/courses');
                  setMobileMenuOpen(false);
                }}
              >
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full px-5 py-3 bg-white/10 border border-white/15 rounded-xl text-white placeholder:text-slate-400 focus:border-accent-500/60 focus:outline-none"
                />
              </form>
              {/* Mobile nav links */}
              <div className="flex flex-col gap-1">
                <Link to="/courses" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">{t.nav.explore}</Link>
                <Link to="/start" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">{t.nav.startLearning}</Link>
                <Link to="/store" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">{t.nav.knowledgeStore}</Link>
                <Link to="/meetings" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">Meetings</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">{t.footerExtra?.aboutUs || 'About Us'}</Link>
                <Link to="/videos" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">Videos</Link>
                <Link to="/faq" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">FAQ</Link>
                <Link to="/admissions" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">Admissions</Link>
                <Link to="/contact" onClick={() => setMobileMenuOpen(false)} className="px-4 py-3 text-slate-200 hover:bg-white/5 rounded-lg text-sm font-semibold transition-colors">{t.footerExtra?.contactUs || 'Contact Us'}</Link>
              </div>
              {/* Mobile auth buttons */}
              <div className="flex gap-3 pt-2 border-t border-white/10">
                {user ? (
                  <>
                    <Link to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student'} onClick={() => setMobileMenuOpen(false)} className="flex-1 px-5 py-3 bg-accent-500 text-[#0C0D30] rounded-xl text-center text-sm font-bold">{t.nav.dashboard}</Link>
                    <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="px-5 py-3 bg-white/10 text-white rounded-xl text-sm font-bold">{t.nav.logout}</button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="flex-1 px-5 py-3 bg-white/10 text-white rounded-xl text-center text-sm font-bold">{t.nav.login}</Link>
                    <Link to="/register" onClick={() => setMobileMenuOpen(false)} className="flex-1 px-5 py-3 bg-accent-500 text-[#0C0D30] rounded-xl text-center text-sm font-bold">{t.nav.signUp}</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <header className="relative min-h-[92vh] flex items-center pt-28 pb-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-16 items-center relative z-10">
          <div className="space-y-8 animate-in fade-in slide-in-from-left-8 duration-1000">
            <span className="eyebrow">{t.name}</span>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-[4.4rem] font-bold leading-[1.12] tracking-wide text-white">
              {t.tagline}
            </h1>
            <div className="gold-rule w-24" />
            <p className="text-xl text-slate-300 leading-relaxed font-medium max-w-xl">
              {t.heroSub}
            </p>
            {t.mission && (
              <div className="border-l-2 border-accent-500 bg-accent-500/[0.07] rounded-r-2xl px-6 py-5 max-w-xl">
                <p className="text-lg text-accent-200 italic leading-relaxed font-medium">
                  {t.mission}
                </p>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/register" className="btn-gold">
                {t.nav.register}
              </Link>
              <Link to="/courses" className="btn-ghost">
                {t.nav.explore}
              </Link>
            </div>
            {/* Trust row — from the academy's own description */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-sm text-slate-300">
              <span className="flex items-center gap-2"><Users size={15} className="text-accent-400" /> Live one-to-one classes</span>
              <span className="flex items-center gap-2"><Award size={15} className="text-accent-400" /> Qualified teachers</span>
              <span className="flex items-center gap-2"><BookOpen size={15} className="text-accent-400" /> Kids &amp; adults</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-8 bg-gradient-to-br from-accent-500/15 to-primary-400/10 blur-3xl rounded-full"></div>
            <div className="relative rounded-[2rem] overflow-hidden shadow-2xl border border-accent-500/40 bg-[#0C0D30]">
              <div className="w-full h-[340px] sm:h-[420px] p-6 sm:p-8 flex items-center justify-center">
                <img src="/academy-logo.svg" alt={t.name} className="w-full h-full object-contain" style={{ filter: 'brightness(1.08) contrast(1.02) drop-shadow(0 12px 26px rgba(15, 23, 42, 0.28))' }} />
              </div>
              <div className="border-t border-accent-500/25 bg-black/60 p-6">
                <h3 className="font-display text-lg font-bold text-white mb-3">{heroSearchTitle}</h3>
                <form onSubmit={(e) => { e.preventDefault(); handleHeroSearch(); }} className="flex gap-2">
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => { setHeroSearch(e.target.value); setHeroSearched(false); }}
                    placeholder={heroSearchPlaceholder}
                    className="flex-1 px-4 py-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder:text-slate-300 focus:border-accent-500/70 focus:outline-none text-sm"
                  />
                  <button
                    type="submit"
                    disabled={heroSearching || !heroSearch.trim()}
                    className="px-5 py-3 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded-xl font-bold disabled:opacity-50 transition-all flex items-center gap-2 text-sm"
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
                        className="px-2.5 py-1 bg-white/10 backdrop-blur-sm border border-white/15 rounded-full text-[11px] text-white/80 hover:text-white hover:bg-white/20 transition-all"
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {/* Search results dropdown below image */}
            {heroSearched && (
              <div className="mt-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 space-y-3">
                {heroResults.length > 0 && (
                  <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-2">Matching Courses</p>
                    <div className="space-y-2">
                      {heroResults.map(c => (
                        <Link
                          key={c.id}
                          to={getCourseDetailPath(c.id)}
                          className="flex items-center justify-between gap-3 px-4 py-3 bg-white/5 border border-white/10 rounded-xl hover:border-accent-500/50 transition-all group"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-white truncate">{c.title}</p>
                            <p className="text-xs text-slate-400 truncate">{c.category.replace('-', ' ')} · {c.level}</p>
                          </div>
                          <ArrowRight size={14} className="text-slate-400 group-hover:text-accent-400 flex-shrink-0 transition-colors" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {aiCourse && (
                  <div className="bg-accent-500/[0.08] border border-accent-500/30 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles size={14} className="text-accent-400" />
                      <p className="text-xs text-accent-300 font-bold uppercase tracking-wider">AI-Generated Course</p>
                    </div>
                    <h4 className="text-base font-bold text-white mb-1">{aiCourse.title}</h4>
                    <p className="text-xs text-slate-300 mb-3">{aiCourse.description}</p>
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="px-2 py-0.5 bg-white/10 rounded-full text-[10px] text-slate-300">{aiCourse.duration}</span>
                      <span className="px-2 py-0.5 bg-white/10 rounded-full text-[10px] text-slate-300">{aiCourse.level}</span>
                      <span className="px-2 py-0.5 bg-white/10 rounded-full text-[10px] text-slate-300">{aiCourse.modules.length} modules</span>
                    </div>
                    <div className="space-y-1 mb-3">
                      {aiCourse.modules.slice(0, 4).map((m, i) => (
                        <p key={i} className="text-xs text-slate-400 flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-accent-500/20 text-accent-400 flex items-center justify-center text-[9px] font-bold flex-shrink-0">{i + 1}</span>
                          {m}
                        </p>
                      ))}
                      {aiCourse.modules.length > 4 && (
                        <p className="text-xs text-slate-500">+{aiCourse.modules.length - 4} more modules</p>
                      )}
                    </div>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded-lg text-xs font-bold transition-all"
                    >
                      Browse Our Courses
                    </Link>
                  </div>
                )}

                {heroResults.length === 0 && !aiCourse && (
                  <div className="text-center py-3">
                    <p className="text-sm text-slate-400 mb-3">No exact matches found for &quot;{heroSearch}&quot;</p>
                    <Link
                      to="/courses"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-accent-500 hover:bg-accent-400 text-[#0C0D30] rounded-lg text-xs font-bold transition-all"
                    >
                      Browse All Courses
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-400/10 blur-[120px] rounded-full"></div>
      </header>

      {/* The Mohammadi Academy Facebook cover banner. */}
      <section className="max-w-7xl mx-auto px-6 -mt-2 relative z-10">
        <a
          href={ACADEMY_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Mohammadi Academy on Facebook"
        >
          <img
            src="/academy-banner.svg"
            alt="Mohammadi Academy — Authentic Islamic Knowledge, Quranic Teachings, Beneficial Reminders and Islamic History. Learn · Reflect · Grow."
            className="w-full h-auto rounded-2xl border border-accent-500/40 shadow-2xl"
            loading="lazy"
          />
        </a>
      </section>

      {/* Featured courses */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="eyebrow">Our Courses</span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mt-4">Begin your journey</h2>
              <p className="text-slate-300 max-w-2xl mt-4">Live one-to-one classes with qualified teachers — from your first letters to fluent recitation and beyond.</p>
            </div>
            <Link to="/courses" className="btn-ghost">View all courses</Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {featuredCourses.map(course => (
              <Link
                key={course.id}
                to={getCourseDetailPath(course.id)}
                className="panel-gold group flex flex-col p-7 transition-all hover:-translate-y-1"
              >
                <span className="inline-flex w-fit items-center rounded-full border border-accent-500/40 bg-accent-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-accent-300">
                  {course.category.replace(/-/g, ' ')}
                </span>
                <h3 className="font-display text-xl font-bold leading-snug text-white mt-5">{course.title}</h3>
                {course.titleArabic && (
                  <p className="font-arabic text-accent-300/90 text-lg mt-2">{course.titleArabic}</p>
                )}
                <p className="text-sm text-slate-300 leading-relaxed mt-3 line-clamp-3 flex-1">{course.description}</p>
                <span className="mt-6 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
                  <span className="capitalize">{course.level} · {course.duration}</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-accent-300 group-hover:text-accent-200">
                    View course <ArrowRight size={13} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Student Journey */}
      <section className="py-20 bg-primary-800/40 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="eyebrow">{t.studentJourney?.label || 'Student Journey'}</span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mt-4">{t.studentJourney?.title || 'A clear roadmap from enrollment to certification'}</h2>
            <p className="text-slate-300 max-w-3xl mx-auto mt-4">{t.studentJourney?.subtitle || 'Parents and students always know what comes next, how progress is measured, and when certification is earned.'}</p>
          </div>

          <div className="grid lg:grid-cols-[2fr,1fr] gap-8 items-start">
            <div className="panel-gold p-8">
              <div className="flex flex-wrap gap-3">
                {(t.studentJourney?.steps || [
                  'Browse & Enroll',
                  'Interactive Lessons',
                  'Practice & Quizzes',
                  'Track Progress',
                  'Earn Certificate'
                ]).map((step: string, index: number) => (
                  <div key={step} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-full px-4 py-2.5">
                    <span className="w-7 h-7 rounded-full bg-accent-500 text-[#0C0D30] text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-white">{step}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid sm:grid-cols-3 gap-4">
                {(t.studentJourney?.levels || [
                  { label: 'Beginner', detail: 'Foundation courses & guided learning' },
                  { label: 'Intermediate', detail: 'Skill-building with practice exercises' },
                  { label: 'Advanced', detail: 'Mastery projects & certification' }
                ]).map((level: any) => (
                  <div key={level.label} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                    <p className="font-display text-sm font-bold tracking-[0.14em] uppercase text-accent-400">{level.label}</p>
                    <p className="text-white font-medium mt-2 text-sm leading-relaxed">{level.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-3xl border border-accent-500/40 bg-accent-500/[0.08] p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-accent-300">{t.studentJourney?.progressTracking || 'Progress Tracking'}</p>
                <h3 className="font-display text-2xl font-bold text-white mt-3">{t.studentJourney?.liveDashboard || 'Live dashboard for parents and students'}</h3>
                <p className="text-slate-200 mt-3 text-sm leading-relaxed">{t.studentJourney?.liveDashboardDesc || 'Attendance, teacher feedback, learning milestones, and monthly reports in one place.'}</p>
              </div>
              <div className="panel-gold p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-slate-400">{t.studentJourney?.certification || 'Certification'}</p>
                <h3 className="font-display text-xl font-bold text-white mt-3">{t.studentJourney?.earnCertificates || 'Earn verified certificates'}</h3>
                <p className="text-slate-300 mt-3 text-sm leading-relaxed">{t.studentJourney?.earnCertificatesDesc || 'Students receive certificates at key milestones and final completion.'}</p>
                <Link to="/courses" className="btn-gold mt-6 !px-6 !py-3">
                  {t.studentJourney?.startJourney || 'Explore Courses'}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Latest videos from our Facebook page */}
      <LatestFacebookSection />

      {/* Latest posts from the Mohammadi Academy Facebook page */}
      <LatestFacebookSection
        posts={ACADEMY_POSTS}
        pageUrl={ACADEMY_PAGE_URL}
        pageName="Mohammadi Academy"
        heading="Latest from Mohammadi Academy"
        description="The newest reminders from the Mohammadi Academy page — the same videos we post on Facebook, right here on the academy website."
      />

      {/* Footer */}
      <footer className="bg-[#07081F] border-t border-accent-500/30 py-14">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-10 border-b border-white/10">
            <LogoLink />
            <p className="font-display text-sm font-bold tracking-[0.3em] uppercase text-accent-400">Learn · Reflect · Grow</p>
          </div>
          <div className="grid md:grid-cols-4 gap-12 py-10">
            <div>
              <h3 className="font-display text-base font-bold tracking-[0.12em] text-accent-400 mb-5 uppercase">{t.footerExtra?.aboutUs || t.aboutUs?.title || 'About Us'}</h3>
              <p className="text-slate-300 leading-relaxed text-sm">{t.name} - {t.footerExtra?.aboutDesc || 'Excellence in Quranic education for all ages'}</p>
            </div>
            <div>
              <h3 className="font-display text-base font-bold tracking-[0.12em] text-accent-400 mb-5 uppercase">{t.footerExtra?.quickLinks || 'Quick Links'}</h3>
              <ul className="space-y-3 text-sm">
                <li><Link to="/courses" className="text-slate-300 hover:text-accent-300 transition-colors">{t.nav.courses}</Link></li>
                <li><Link to="/videos" className="text-slate-300 hover:text-accent-300 transition-colors">Videos</Link></li>
                <li><Link to="/parent" className="text-slate-300 hover:text-accent-300 transition-colors">{t.footerExtra?.parentDashboard || 'Parent Dashboard'}</Link></li>
                <li><Link to="/about" className="text-slate-300 hover:text-accent-300 transition-colors">{t.footerExtra?.aboutUs || t.aboutUs?.title || 'About Us'}</Link></li>
                {language === 'en' && <li><Link to="/quran-tajweed" className="text-slate-300 hover:text-accent-300 transition-colors">{t.footerExtra?.quranLink || 'Quran'}</Link></li>}
                <li><Link to="/register" className="text-slate-300 hover:text-accent-300 transition-colors">{t.nav.register}</Link></li>
                <li><Link to="/admissions" className="text-slate-300 hover:text-accent-300 transition-colors">Admissions</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-base font-bold tracking-[0.12em] text-accent-400 mb-5 uppercase">{t.footerExtra?.contactUs || t.dashboard?.common?.contact || 'Contact Us'}</h3>
            </div>
            <FooterSocialLinks />
          </div>
          <div className="border-t border-white/10 pt-8 text-center">
            <p className="text-slate-400 text-sm">&copy; 2026 {t.shortName}. {t.footerExtra?.allRights || 'All rights reserved.'}</p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default HomePage;

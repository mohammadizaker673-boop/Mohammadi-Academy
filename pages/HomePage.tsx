import React, { useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from '../constants';
import { useLanguage } from '../contexts/LanguageContext';
import { LatestFacebookSection, ACADEMY_POSTS, ACADEMY_PAGE_URL } from '../components/FacebookVideos';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2, ArrowRight, BookOpen, Users, Award, Sparkles, CheckCircle2, Globe, ShieldCheck, CalendarClock, GraduationCap } from 'lucide-react';
import { courses } from '../data/courses';
import { getCourseDetailPath } from '../utils/courseRouting';
import { generateAIText, hasOpenRouterApiKey } from '../services/aiService';

/** The 5-step learning roadmap shown as an interactive stepper. Sample curriculum/outcomes. */
const ROADMAP_STEPS = [
  {
    step: 1,
    title: 'Beginner Foundations',
    sample: ['Noorani Qaida — letters, joining & short vowels', 'Reading short Surahs with a teacher', 'Daily 20-minute guided practice routine'],
    outcome: 'Read short Surahs independently, with correct letters.',
  },
  {
    step: 2,
    title: 'Tajweed Mastery',
    sample: ['Makharij — articulation points of every letter', 'Noon & Meem Sakinah rules, Madd & Qalqalah', 'Recitation correction in every live class'],
    outcome: 'Recite the Quran beautifully, with correct Tajweed.',
  },
  {
    step: 3,
    title: 'Memorization Track',
    sample: ['Proven Hifz techniques — line-by-line & 3×3 system', '4-tier revision system (Muraja\'ah) for retention', 'Personal memorization plan matched to your pace'],
    outcome: 'Memorize new portions and keep them, Juz by Juz.',
  },
  {
    step: 4,
    title: 'Tafsir & Meaning',
    sample: ['Word-by-word translation of the Surahs you recite', 'Reasons for revelation (Asbab al-Nuzul)', 'Lessons from classical Tafsir, applied today'],
    outcome: 'Understand what you recite — and live by it.',
  },
  {
    step: 5,
    title: 'Verified Certification',
    sample: ['Milestone assessments at every stage', 'Verified milestone certificates', 'Ijazah pathway for advanced students'],
    outcome: 'A verified certificate that proves your progress.',
  },
];

const HomePage: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(1);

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

  const featuredCourses = useMemo(() => courses.slice(0, 3), []);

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

  const activeRoadmapStep = ROADMAP_STEPS.find(s => s.step === activeStep) ?? ROADMAP_STEPS[0];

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

      {/* Featured courses */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <span className="eyebrow">Our Courses</span>
              <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#071A16] mt-4">Begin your journey</h2>
              <p className="text-[#071A16]/65 max-w-2xl mt-4">Live one-to-one classes with qualified teachers — from your first letters to fluent recitation and beyond.</p>
            </div>
            <Link to="/courses" className="btn-ghost inline-flex items-center gap-2 rounded-full border border-[#071A16]/20 px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-[#071A16] hover:bg-[#071A16]/5 transition-colors">
              View all courses <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {featuredCourses.map(course => (
              <Link
                key={course.id}
                to={getCourseDetailPath(course.id)}
                className="card group flex flex-col rounded-3xl border border-[#E5E7EB] bg-white p-7 transition-all hover:-translate-y-1 hover:shadow-xl hover:border-[#0E745E]/40"
              >
                <span className="inline-flex w-fit items-center rounded-full border border-[#0E745E]/30 bg-[#0E745E]/[0.07] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#0E745E]">
                  {course.category.replace(/-/g, ' ')}
                </span>
                <h3 className="font-display text-xl font-bold leading-snug text-[#071A16] mt-5">{course.title}</h3>
                {course.titleArabic && (
                  <p className="font-arabic text-[#0E745E] text-lg mt-2">{course.titleArabic}</p>
                )}
                <p className="text-sm text-[#071A16]/65 leading-relaxed mt-3 line-clamp-3 flex-1">{course.description}</p>
                <span className="mt-6 flex items-center justify-between border-t border-[#E5E7EB] pt-5 text-xs text-[#071A16]/55">
                  <span className="capitalize">{course.level} · {course.duration}</span>
                  <span className="inline-flex items-center gap-1.5 font-bold text-[#0E745E] group-hover:text-[#0A5948]">
                    View course <ArrowRight size={13} />
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Student Journey + 5-step learning roadmap */}
      <section id="how-it-works" className="py-20 bg-white border-y border-[#E5E7EB]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="eyebrow">{t.studentJourney?.label || 'Student Journey'}</span>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-[#071A16] mt-4">{t.studentJourney?.title || 'A clear roadmap from enrollment to certification'}</h2>
            <p className="text-[#071A16]/65 max-w-3xl mx-auto mt-4">{t.studentJourney?.subtitle || 'Parents and students always know what comes next, how progress is measured, and when certification is earned.'}</p>
          </div>

          <div className="grid lg:grid-cols-[2fr,1fr] gap-8 items-start">
            <div className="rounded-3xl border border-[#E5E7EB] bg-[#FAF8F3] p-8">
              <div className="flex flex-wrap gap-3">
                {(t.studentJourney?.steps || [
                  'Browse & Enroll',
                  'Interactive Lessons',
                  'Practice & Quizzes',
                  'Track Progress',
                  'Earn Certificate'
                ]).map((step: string, index: number) => (
                  <div key={step} className="flex items-center gap-3 bg-white border border-[#E5E7EB] rounded-full px-4 py-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#0E745E] text-white text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-sm font-semibold text-[#071A16]">{step}</span>
                  </div>
                ))}
              </div>
              <div className="mt-8 grid sm:grid-cols-3 gap-4">
                {(t.studentJourney?.levels || [
                  { label: 'Beginner', detail: 'Foundation courses & guided learning' },
                  { label: 'Intermediate', detail: 'Skill-building with practice exercises' },
                  { label: 'Advanced', detail: 'Mastery projects & certification' }
                ]).map((level: any) => (
                  <div key={level.label} className="rounded-2xl border border-[#E5E7EB] bg-white p-5">
                    <p className="font-display text-sm font-bold tracking-[0.14em] uppercase text-[#0E745E]">{level.label}</p>
                    <p className="text-[#071A16] font-medium mt-2 text-sm leading-relaxed">{level.detail}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-3xl border border-[#0E745E]/30 bg-[#0E745E]/[0.06] p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#0E745E] font-bold">{t.studentJourney?.progressTracking || 'Progress Tracking'}</p>
                <h3 className="font-display text-2xl font-bold text-[#071A16] mt-3">{t.studentJourney?.liveDashboard || 'Live dashboard for parents and students'}</h3>
                <p className="text-[#071A16]/70 mt-3 text-sm leading-relaxed">{t.studentJourney?.liveDashboardDesc || 'Attendance, teacher feedback, learning milestones, and monthly reports in one place.'}</p>
              </div>
              <div className="rounded-3xl border border-[#E5E7EB] bg-[#FAF8F3] p-6">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#071A16]/50 font-bold">{t.studentJourney?.certification || 'Certification'}</p>
                <h3 className="font-display text-xl font-bold text-[#071A16] mt-3">{t.studentJourney?.earnCertificates || 'Earn verified certificates'}</h3>
                <p className="text-[#071A16]/65 mt-3 text-sm leading-relaxed">{t.studentJourney?.earnCertificatesDesc || 'Students receive certificates at key milestones and final completion.'}</p>
                <Link to="/courses" className="btn-gold mt-6 inline-flex items-center gap-2 rounded-full bg-[#C89B3C] px-6 py-3 text-xs font-bold uppercase tracking-[0.15em] text-white hover:bg-[#b08a2f] transition-colors">
                  {t.studentJourney?.startJourney || 'Explore Courses'}
                </Link>
              </div>
            </div>
          </div>

          {/* 5-step learning roadmap — interactive stepper */}
          <div className="mt-16">
            <div className="text-center mb-10">
              <span className="eyebrow">Your Learning Roadmap</span>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#071A16] mt-4">Five steps, from first letters to certification</h3>
              <p className="text-[#071A16]/65 max-w-2xl mx-auto mt-3">Tap a step to see its sample curriculum and what you will be able to do when you finish it.</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3" role="tablist" aria-label="Learning roadmap steps">
              {ROADMAP_STEPS.map(s => {
                const isActive = activeStep === s.step;
                return (
                  <button
                    key={s.step}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveStep(s.step)}
                    className={`flex-1 text-left rounded-2xl border px-5 py-4 transition-all ${
                      isActive
                        ? 'border-[#0E745E] bg-[#0E745E] text-white shadow-lg shadow-[#0E745E]/25'
                        : 'border-[#E5E7EB] bg-white text-[#071A16] hover:border-[#0E745E]/50'
                    }`}
                  >
                    <span className={`inline-flex w-8 h-8 rounded-full items-center justify-center text-sm font-bold mb-2 ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#0E745E]/10 text-[#0E745E]'
                    }`}>
                      {s.step}
                    </span>
                    <span className="block font-display text-base font-bold leading-snug">{s.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 rounded-3xl border border-[#E5E7EB] bg-[#FAF8F3] p-7 sm:p-8 grid md:grid-cols-2 gap-8">
              <div>
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#0E745E] font-bold mb-3">
                  Step {activeRoadmapStep.step} · {activeRoadmapStep.title} — Sample Curriculum
                </p>
                <ul className="space-y-3">
                  {activeRoadmapStep.sample.map(item => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#071A16]/80 leading-relaxed">
                      <CheckCircle2 size={17} className="text-[#0E745E] mt-0.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-[#071A16] text-white p-6">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#E5B85B] font-bold mb-3 flex items-center gap-2">
                  <GraduationCap size={15} /> What you will achieve
                </p>
                <p className="font-display text-xl font-bold leading-snug">{activeRoadmapStep.outcome}</p>
                <Link to="/start" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#0E745E] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#0A5948] transition-colors">
                  Start this step free <ArrowRight size={14} />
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

      <PublicFooter />
    </div>
  );
};

export default HomePage;

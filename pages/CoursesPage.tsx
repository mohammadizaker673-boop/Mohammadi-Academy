import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Clock, Users, GraduationCap, ArrowRight, Search, Languages } from 'lucide-react';
import { courses, PLAN_TIERS } from '../data/courses';
import { fetchAutomatedCourses } from '../services/automatedCourseService';
import { AutomatedCourse } from '../types/automated-course.types';
import { useLanguage } from '../contexts/LanguageContext';
import { TRANSLATIONS } from '../constants';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { getCourseDetailPath } from '../utils/courseRouting';

type PillarTab = 'all' | 'quran' | 'skills';
type FilterPill = 'all' | 'children' | 'youth' | 'adults' | 'beginner' | 'intermediate';

const PILLAR_TABS: { id: PillarTab; title: string; description: string }[] = [
  {
    id: 'quran',
    title: 'Track 1 — Quran & Sacred Sciences',
    description: 'Quran, Tajweed, Hifz, Tafsir, Arabic and Islamic Studies — live 1-on-1 with Ijazah-certified teachers.',
  },
  {
    id: 'skills',
    title: 'Track 2 — Youth & Future Skills',
    description: 'Science, technology, languages, business and life skills — practical learning for the modern world.',
  },
];

const FILTER_PILLS: { id: FilterPill; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'children', label: 'Kids' },
  { id: 'youth', label: 'Youth' },
  { id: 'adults', label: 'Adults' },
  { id: 'beginner', label: 'Beginner' },
  { id: 'intermediate', label: 'Intermediate' },
];

/** Map a legacy category value to its pillar. Arabic belongs to the sacred track. */
const pillarOfCategory = (category: string): 'quran' | 'skills' =>
  category === 'quran' || category === 'islamic-studies' ? 'quran' : 'skills';

const CoursesPage: React.FC = () => {
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const [searchParams] = useSearchParams();
  const [pillarTab, setPillarTab] = useState<PillarTab>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterPill, setFilterPill] = useState<FilterPill>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [automatedCourses, setAutomatedCourses] = useState<AutomatedCourse[]>([]);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);

  useEffect(() => {
    const ageGroupParam = searchParams.get('ageGroup');
    const categoryParam = searchParams.get('category');
    const searchParam = searchParams.get('q');
    if (ageGroupParam === 'children' || ageGroupParam === 'youth' || ageGroupParam === 'adults') {
      setFilterPill(ageGroupParam);
    }
    if (categoryParam) {
      setSelectedCategory(categoryParam);
      setPillarTab(pillarOfCategory(categoryParam));
    }
    if (searchParam) {
      setSearchTerm(searchParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const loadAutomatedCourses = async () => {
      try {
        const data = await fetchAutomatedCourses();
        setAutomatedCourses(data.filter(course => course.isActive && course.status === 'published'));
      } catch (error) {
        console.error('Failed to load automated courses:', error);
      }
    };

    loadAutomatedCourses();
  }, []);

  if (!t) {
    return (
      <div style={{ color: '#071A16', padding: '20px', textAlign: 'center' }}>
        <h2>Error: Translations not loaded</h2>
      </div>
    );
  }

  const normalizeText = (value: string) =>
    value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const normalizedSearchTerm = normalizeText(searchTerm);
  const searchTokens = normalizedSearchTerm ? normalizedSearchTerm.split(' ') : [];

  const matchesFilterPill = (ageGroup: string | undefined, level: string) => {
    if (filterPill === 'all') return true;
    if (filterPill === 'children') return ageGroup === 'children' || ageGroup === 'preteens';
    if (filterPill === 'youth') return ageGroup === 'youth' || ageGroup === 'all';
    if (filterPill === 'adults') return ageGroup === 'adults' || ageGroup === 'all';
    if (filterPill === 'beginner') return level === 'beginner' || level === 'all';
    if (filterPill === 'intermediate') return level === 'intermediate' || level === 'all';
    return true;
  };

  const filteredCourses = courses.filter(course => {
    const pillarMatch = pillarTab === 'all' || course.pillar === pillarTab;
    const categoryMatch = selectedCategory === 'all' || course.category === selectedCategory;
    const pillMatch = matchesFilterPill(course.ageGroup, course.level);
    const searchableText = normalizeText([
      course.title,
      course.titleArabic,
      course.description,
      course.targetAudience,
      course.category,
      course.ageGroup,
      course.level,
      ...(course.learningOutcomes?.map(outcome => outcome.description) ?? [])
    ]
      .filter(Boolean)
      .join(' '));
    const searchMatch = searchTokens.length === 0 || searchTokens.every(token => searchableText.includes(token));
    return pillarMatch && categoryMatch && pillMatch && searchMatch;
  });

  const filteredAutomatedCourses = automatedCourses.filter(course => {
    const pillarMatch = pillarTab === 'all' || pillarOfCategory(course.category) === pillarTab;
    const categoryMatch = selectedCategory === 'all' || course.category === selectedCategory;
    const pillMatch = matchesFilterPill(course.ageGroup, course.level);
    const searchableText = normalizeText([
      course.title,
      course.description,
      course.category,
      course.ageGroup,
      course.level
    ]
      .filter(Boolean)
      .join(' '));
    const searchMatch = searchTokens.length === 0 || searchTokens.every(token => searchableText.includes(token));
    return pillarMatch && categoryMatch && pillMatch && searchMatch;
  });

  const quranCourses = filteredCourses.filter(c => c.pillar === 'quran');
  const skillsCourses = filteredCourses.filter(c => c.pillar === 'skills');
  const visiblePillars = PILLAR_TABS.filter(p => pillarTab === 'all' || pillarTab === p.id);
  const coursesForPillar = (pillar: 'quran' | 'skills') => (pillar === 'quran' ? quranCourses : skillsCourses);
  const fromPrice = Math.min(...PLAN_TIERS.map(tier => tier.monthly));

  const CourseCard: React.FC<{ course: (typeof courses)[number] }> = ({ course }) => (
    <article className="card flex flex-col rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl hover:border-[#0E745E]/40">
      <div className="bg-[#071A16] p-6">
        <div className="flex justify-between items-start mb-3">
          <GraduationCap className="w-10 h-10 text-[#E5B85B]" />
          <span className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-xs font-bold text-white capitalize">{course.level}</span>
        </div>
        <h3 className="font-display text-xl font-bold text-white leading-snug">{course.title}</h3>
        {course.titleArabic && <p className="text-[#E5B85B]/90 text-lg font-arabic mt-1">{course.titleArabic}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {course.ageGroup && (
            <span className="px-2 py-1 text-xs bg-white/10 rounded-full text-white uppercase">{course.ageGroup}</span>
          )}
          {course.lowBandwidthFriendly && (
            <span className="px-2 py-1 text-xs bg-white/10 rounded-full text-white">Low Bandwidth</span>
          )}
        </div>
      </div>
      <div className="p-6 flex flex-col flex-1">
        <p className="text-sm text-[#071A16]/65 leading-relaxed mb-4 line-clamp-3 flex-1">{course.description}</p>
        <div className="space-y-2 mb-5 text-sm text-[#071A16]/60">
          <div className="flex items-center gap-2"><Users className="w-4 h-4 text-[#0E745E]" /><span>{course.ageRange}</span></div>
          <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#0E745E]" /><span>{course.duration}</span></div>
          <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#0E745E]" /><span>{course.learningOutcomes.length} Learning Outcomes</span></div>
          {course.languages && course.languages.length > 0 && (
            <div className="flex items-center gap-2"><Languages className="w-4 h-4 text-[#0E745E]" /><span>{course.languages.map(lang => lang.charAt(0).toUpperCase() + lang.slice(1)).join(', ')}</span></div>
          )}
        </div>
        <div className="mb-5 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl">
          <p className="text-xs text-[#071A16]/55 mb-1">Starting from</p>
          <p className="text-2xl font-bold text-[#0E745E]">${fromPrice}<span className="text-sm font-normal text-[#071A16]/55">/month</span></p>
          <p className="text-xs text-[#071A16]/55 mt-0.5">Starter · Growth · Advanced plans</p>
        </div>
        <div className="flex gap-2">
          <Link to={getCourseDetailPath(course.id)} className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 border border-[#071A16]/15 rounded-full text-sm font-bold text-[#071A16] hover:bg-[#071A16]/5 transition-colors">
            {t.form.viewDetails} <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/start" className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#0E745E] hover:bg-[#0A5948] rounded-full text-sm font-bold text-white transition-colors">
            Start Free Trial
          </Link>
        </div>
      </div>
    </article>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <PublicNavbar />

      <section className="bg-[#071A16] text-white">
        <div className="max-w-7xl mx-auto px-6 pt-16 pb-14 text-center">
          <span className="eyebrow !text-[#E5B85B]">Programs</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4">{t.form.ourCourses}</h1>
          <p className="text-lg text-white/70 mt-4 max-w-2xl mx-auto">{t.form.comprehensiveEducation}</p>
          <div className="relative w-full max-w-2xl mx-auto mt-8">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowSuggestions(e.target.value.length > 0);
              }}
              onFocus={() => setShowSuggestions(searchTerm.length > 0)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              placeholder="Search courses... (e.g., Quran, Arabic, Islamic Studies)"
              aria-label="Search courses"
              className="w-full px-6 py-3.5 pr-12 bg-white/10 border border-white/20 rounded-full text-white placeholder:text-white/50 focus:border-[#E5B85B]/70 focus:outline-none transition-all"
            />
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60" size={20} />
            {showSuggestions && searchTerm.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-[#E5E7EB] rounded-2xl shadow-xl z-40 p-4 max-h-64 overflow-y-auto text-left">
                <p className="text-sm text-[#071A16]/55 mb-3">Search Results for &quot;{searchTerm}&quot;</p>
                {filteredCourses.length > 0 || filteredAutomatedCourses.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {filteredCourses.slice(0, 5).map(course => (
                      <Link
                        key={course.id}
                        to={getCourseDetailPath(course.id)}
                        onClick={() => setShowSuggestions(false)}
                        className="block px-3 py-2 text-sm text-[#071A16]/80 hover:text-[#0E745E] hover:bg-[#FAF8F3] rounded transition-colors"
                      >
                        <span className="font-semibold">{course.title}</span>
                        {course.titleArabic && <span className="text-xs text-[#071A16]/45 ml-2">• {course.titleArabic}</span>}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#071A16]/50">No courses found matching &quot;{searchTerm}&quot;</p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pillar tabs */}
      <section className="max-w-7xl mx-auto px-6 pt-10">
        <div className="grid sm:grid-cols-3 gap-3" role="tablist" aria-label="Course tracks">
          <button
            type="button"
            role="tab"
            aria-selected={pillarTab === 'all'}
            onClick={() => { setPillarTab('all'); setSelectedCategory('all'); }}
            className={`rounded-2xl border px-5 py-4 text-left transition-all ${
              pillarTab === 'all'
                ? 'border-[#0E745E] bg-[#0E745E] text-white shadow-lg shadow-[#0E745E]/25'
                : 'border-[#E5E7EB] bg-white text-[#071A16] hover:border-[#0E745E]/50'
            }`}
          >
            <span className="block font-display text-lg font-bold">All Programs</span>
            <span className={`block text-xs mt-1 ${pillarTab === 'all' ? 'text-white/70' : 'text-[#071A16]/55'}`}>
              Both tracks — {courses.length} courses
            </span>
          </button>
          {PILLAR_TABS.map(tab => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={pillarTab === tab.id}
              onClick={() => { setPillarTab(tab.id); setSelectedCategory('all'); }}
              className={`rounded-2xl border px-5 py-4 text-left transition-all ${
                pillarTab === tab.id
                  ? 'border-[#0E745E] bg-[#0E745E] text-white shadow-lg shadow-[#0E745E]/25'
                  : 'border-[#E5E7EB] bg-white text-[#071A16] hover:border-[#0E745E]/50'
              }`}
            >
              <span className="block font-display text-lg font-bold">{tab.title}</span>
              <span className={`block text-xs mt-1 ${pillarTab === tab.id ? 'text-white/70' : 'text-[#071A16]/55'}`}>
                {courses.filter(c => c.pillar === tab.id).length} courses
              </span>
            </button>
          ))}
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 mt-8 items-center">
          <span className="text-sm font-semibold text-[#071A16]/60 mr-1">Filter:</span>
          {FILTER_PILLS.map(pill => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilterPill(pill.id)}
              aria-pressed={filterPill === pill.id}
              className={`chip rounded-full border px-4 py-2 text-sm font-bold transition-all ${
                filterPill === pill.id
                  ? 'border-[#0E745E] bg-[#0E745E] text-white'
                  : 'border-[#E5E7EB] bg-white text-[#071A16]/70 hover:border-[#0E745E]/50 hover:text-[#0E745E]'
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 pb-20 pt-10 space-y-16">
        {searchTerm && (
          <div className="bg-[#0E745E]/[0.06] border border-[#0E745E]/25 rounded-2xl p-6">
            <h2 className="text-2xl font-bold font-display">Search Results for &quot;{searchTerm}&quot;</h2>
            <p className="text-[#071A16]/65 mt-1">
              Found {filteredAutomatedCourses.length + filteredCourses.length} course{filteredAutomatedCourses.length + filteredCourses.length !== 1 ? 's' : ''} matching your search
            </p>
          </div>
        )}

        {searchTerm && filteredCourses.length === 0 && filteredAutomatedCourses.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#E5E7EB]">
            <p className="text-[#071A16] text-lg font-semibold mb-2">No courses found for &quot;{searchTerm}&quot;</p>
            <p className="text-[#071A16]/55 mb-6">Try searching for: Quran, Arabic, Islamic Studies, AI, or other keywords</p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
                setPillarTab('all');
              }}
              className="px-6 py-2.5 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full text-sm font-bold transition-colors"
            >
              View All Courses
            </button>
          </div>
        )}

        {visiblePillars.map(tab => (
          <section key={tab.id} id={tab.id === 'quran' ? 'pillar-quran' : 'pillar-skills'} aria-label={tab.title}>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-3">
              <h2 className="font-display text-3xl font-bold">{tab.title}</h2>
              <span className="text-sm text-[#071A16]/55">{coursesForPillar(tab.id).length} courses</span>
            </div>
            <p className="text-[#071A16]/65 max-w-3xl mb-8">{tab.description}</p>
            {coursesForPillar(tab.id).length === 0 ? (
              <p className="text-[#071A16]/55 py-10 text-center bg-white border border-[#E5E7EB] rounded-3xl">
                No courses match your filters in this track. Try a different filter.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coursesForPillar(tab.id).map(course => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            )}
          </section>
        ))}

        {filteredAutomatedCourses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-3xl font-bold">Automated Premium Courses</h2>
              <span className="text-sm text-[#071A16]/55">{filteredAutomatedCourses.length} courses</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAutomatedCourses.map(course => (
                <article key={course.id} className="flex flex-col rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden transition-all hover:-translate-y-1 hover:shadow-xl">
                  <div className="bg-[#0D2620] p-6">
                    <div className="flex justify-between items-start mb-3">
                      <GraduationCap className="w-10 h-10 text-[#E5B85B]" />
                      <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-white">Automated</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-white">{course.title}</h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="px-2 py-1 text-xs bg-white/10 rounded-full text-white capitalize">{course.level}</span>
                      <span className="px-2 py-1 text-xs bg-white/10 rounded-full text-white">{course.accessDurationDays} days</span>
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <p className="text-sm text-[#071A16]/65 leading-relaxed mb-4 line-clamp-3 flex-1">{course.description}</p>
                    <div className="space-y-2 mb-5 text-sm text-[#071A16]/60">
                      <div className="flex items-center gap-2"><Users className="w-4 h-4 text-[#0E745E]" /><span>{course.ageRange || 'All ages'}</span></div>
                      <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-[#0E745E]" /><span>Self-paced</span></div>
                      <div className="flex items-center gap-2"><BookOpen className="w-4 h-4 text-[#0E745E]" /><span>{course.language}</span></div>
                    </div>
                    <div className="mb-5 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl">
                      <p className="text-xs text-[#071A16]/55 mb-1">Access</p>
                      {course.priceType === 'free' ? (
                        <p className="text-2xl font-bold text-[#0E745E]">Free</p>
                      ) : (
                        <p className="text-2xl font-bold text-[#0E745E]">from ${course.pricing[0]?.pricePerMonth ?? 15}/mo</p>
                      )}
                      <p className="text-xs text-[#071A16]/55">{course.accessDurationDays} days access</p>
                    </div>
                    <Link to={`/automated/${course.id}`} className="flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#0E745E] hover:bg-[#0A5948] rounded-full text-sm font-bold text-white transition-colors">
                      View Details <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};

export default CoursesPage;

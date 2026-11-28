import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { BookOpen, Clock, Users, GraduationCap, CheckCircle, Calendar, Video, Globe, ArrowLeft, Play, Shield, CreditCard, MessageCircle, AlertCircle } from 'lucide-react';
import { courses, PLAN_TIERS } from '../data/courses';
import { Seo } from '../components/Seo';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { supabase } from '../services/supabase';
import { useAuth } from '../contexts/AuthContext';
import { WHATSAPP_NUMBER } from '../constants';

// ─── Enrolment ─────────────────────────────────────────
// There is no payment gateway on the site. Enrolling creates a REAL
// enrolment request the academy can see (admission_requests for logged-in
// students, contact_messages for guests) and hands the student to WhatsApp
// to book the free trial and confirm the plan. Nothing is claimed as
// "enrolled" until that record exists.
const ENROLMENT_PREFIX = 'enrolment:';

const CourseDetailPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const course = courses.find(c => c.id === courseId);

  const isHifzCourse = courseId === 'hifz-quran';
  const isArabicCourse = courseId === 'arabic-language';
  const isNooraniCourse = courseId === 'noorani-qaida';

  const [enrolled, setEnrolled] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(0);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [enrolling, setEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState(false);

  // Has this student already requested enrolment for this course?
  useEffect(() => {
    if (!courseId || !user?.email) return;
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from('admission_requests')
        .select('id')
        .eq('email', user.email!.trim().toLowerCase())
        .eq('course_interest', `${ENROLMENT_PREFIX}${courseId}`)
        .limit(1);
      if (!cancelled && !error && data && data.length > 0) setEnrolled(true);
    })();
    return () => { cancelled = true; };
  }, [courseId, user?.email]);

  /** Price text for the selected plan in the active billing cycle. */
  const planPriceText = (plan: { pricePerMonth: number; label: string }, idx: number) => {
    if (plan.pricePerMonth === 0) return `${plan.label} (Free)`;
    if (billingCycle === 'yearly') {
      const yearly = PLAN_TIERS[idx]?.yearly ?? plan.pricePerMonth * 10;
      return `${plan.label} — $${yearly}/year`;
    }
    return `${plan.label} — $${plan.pricePerMonth}/month`;
  };

  const whatsappEnrolUrl = () => {
    if (!course) return `https://wa.me/${WHATSAPP_NUMBER}`;
    const plan = course.pricing[selectedPlan];
    const planText = planPriceText(plan, selectedPlan);
    const text = `Assalamu alaikum, I want to enrol in ${course.title} (${planText}). Please confirm my free trial.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  };

  const handleEnroll = async () => {
    if (!courseId || !course || enrolling) return;
    setEnrolling(true);
    setEnrollError(false);
    const plan = course.pricing[selectedPlan];
    const planText = planPriceText(plan, selectedPlan);
    const requestMessage = `Enrolment request for ${course.title} (${courseId}). Plan: ${planText}. Student to complete enrolment on WhatsApp.`;
    try {
      if (user?.email) {
        // Logged-in student: real record in admission_requests (admin sees it).
        const { error } = await supabase.from('admission_requests').insert({
          full_name: user.displayName || user.email.split('@')[0],
          email: user.email.trim().toLowerCase(),
          phone: user.phone || '',
          status: 'pending',
          student_type: 'online',
          course_interest: `${ENROLMENT_PREFIX}${courseId}`,
          message: requestMessage,
        });
        if (error) throw error;
      } else {
        // Guest: admission_requests is authenticated-only, so the request
        // goes to contact_messages (visitors can write there) instead.
        const { error } = await supabase.from('contact_messages').insert({
          name: 'Guest enrolment request',
          email: '',
          phone: '',
          subject: `Enrolment Request: ${course.title}`,
          message: requestMessage,
        });
        if (error) throw error;
      }
      setEnrolled(true);
    } catch (err) {
      console.error('Enrolment request failed:', err);
      setEnrollError(true);
    } finally {
      setEnrolling(false);
    }
  };

  const handleLaunchCourse = () => {
    if (!enrolled) {
      document.getElementById('enroll-section')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (isHifzCourse) navigate('/hifz/hifz-quran');
    else if (isArabicCourse) navigate('/learn-arabic');
    else if (isNooraniCourse) navigate('/student/noorani-qaida-player');
    else navigate(`/learn/${courseId}`);
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
        <PublicNavbar />
        <Seo
          title="Course Not Found"
          description="This course does not exist at Mohammadi Online Quran Academy. Browse our live one-to-one Quran, Tajweed, Hifz, Arabic and Islamic Studies courses."
          path={courseId ? `/courses/${courseId}` : '/courses'}
          noindex
        />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <h1 className="font-display text-3xl font-bold mb-4">Course Not Found</h1>
            <Link to="/courses" className="text-[#0E745E] hover:text-[#0A5948] font-bold">← Back to Courses</Link>
          </div>
        </div>
        <PublicFooter />
      </div>
    );
  }

  const scrollToEnroll = () => {
    document.getElementById('enroll-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  const isFree = course.priceType === 'free' || course.pricing[0].pricePerMonth === 0;

  const courseJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: course.description,
    provider: {
      '@type': 'Organization',
      name: 'Mohammadi Online Quran Academy',
      url: 'https://mohammadiacademy.org',
    },
  };

  /** Price shown on a plan card in the active billing cycle. */
  const displayPrice = (idx: number) =>
    billingCycle === 'yearly'
      ? PLAN_TIERS[idx]?.yearly ?? course.pricing[idx].pricePerMonth * 10
      : course.pricing[idx].pricePerMonth;

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <Seo
        title={course.title}
        description={course.description.replace(/\s+/g, ' ').trim().slice(0, 160)}
        path={`/courses/${course.id}`}
      />
      <script type="application/ld+json">{JSON.stringify(courseJsonLd)}</script>
      <PublicNavbar />

      <section className="bg-[#071A16] text-white py-16 px-4 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, rgba(200,155,60,0.06) 0 1px, transparent 1px 56px), repeating-linear-gradient(-45deg, rgba(200,155,60,0.06) 0 1px, transparent 1px 56px)',
          }}
        />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex items-center gap-3 mb-6">
            <Link to="/" className="text-white/70 hover:text-white transition-colors flex items-center gap-2">
              <ArrowLeft className="w-5 h-5" /> Back to Home
            </Link>
            <span className="text-white/40">|</span>
            <span className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white capitalize">
              {course.level}
            </span>
            {course.pillar && (
              <span className="px-3 py-1 bg-[#C89B3C]/20 text-[#E5B85B] rounded-full text-sm font-bold">
                {course.pillar === 'quran' ? 'Quran & Sacred Sciences' : 'Youth & Future Skills'}
              </span>
            )}
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">{course.title}</h1>
          {course.titleArabic && <p className="text-3xl text-[#E5B85B] mb-6 font-arabic">{course.titleArabic}</p>}
          <p className="text-xl text-white/80 max-w-3xl mb-8">{course.description}</p>

          {isHifzCourse && enrolled && (
            <button
              onClick={handleLaunchCourse}
              className="px-8 py-4 bg-white text-[#0E745E] rounded-full font-bold text-lg hover:bg-[#FAF8F3] transition-all shadow-xl flex items-center gap-3"
            >
              <Play className="w-6 h-6" />
              🌟 Start Your Hifz Journey Now
            </button>
          )}
          {isHifzCourse && !enrolled && (
            <button
              onClick={scrollToEnroll}
              className="px-8 py-4 bg-white text-[#0E745E] rounded-full font-bold text-lg hover:bg-[#FAF8F3] transition-all shadow-xl flex items-center gap-3"
            >
              <CreditCard className="w-6 h-6" />
              Enroll to Start Hifz
            </button>
          )}
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
            <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-2"><GraduationCap className="w-6 h-6 text-[#0E745E]" />Course Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-[#071A16]/75">
                <Users className="w-5 h-5 text-[#0E745E]" />
                <span>Age group: {course.ageGroup ? course.ageGroup.toUpperCase() : course.ageRange}</span>
              </div>
              <div className="flex items-center gap-3 text-[#071A16]/75">
                <Clock className="w-5 h-5 text-[#0E745E]" />
                <span>Duration: {course.duration}</span>
              </div>
              <div className="flex items-center gap-3 text-[#071A16]/75">
                <Globe className="w-5 h-5 text-[#0E745E]" />
                <span>Language: {course.languages && course.languages.length > 0 ? course.languages.map(lang => lang.charAt(0).toUpperCase() + lang.slice(1)).join(', ') : 'Dari / Pashto / English'}</span>
              </div>
              <div className="flex items-center gap-3 text-[#071A16]/75">
                <BookOpen className="w-5 h-5 text-[#0E745E]" />
                <span>Price: {isFree ? 'Free' : `from $${course.pricing[0].pricePerMonth}/month`}</span>
              </div>
              {course.lowBandwidthFriendly && (
                <div className="flex items-center gap-3 text-[#071A16]/75">
                  <span className="w-5 h-5">📶</span>
                  <span>Low bandwidth friendly</span>
                </div>
              )}
            </div>
            <div className="mt-6">
              {enrolled ? (
                <button onClick={handleLaunchCourse} className="px-6 py-3 bg-[#0E745E] hover:bg-[#0A5948] rounded-full transition-all shadow-lg flex items-center gap-2 font-bold text-white">
                  <Play className="w-5 h-5" />
                  Start Learning
                </button>
              ) : (
                <button onClick={scrollToEnroll} className="px-6 py-3 bg-[#0E745E] hover:bg-[#0A5948] rounded-full transition-all shadow-lg flex items-center gap-2 font-bold text-white">
                  <CreditCard className="w-5 h-5" />
                  {isFree ? 'Enroll for Free' : 'Enroll Now'}
                </button>
              )}
            </div>
          </section>

          <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
            <h2 className="font-display text-2xl font-bold mb-4 flex items-center gap-2"><Users className="w-6 h-6 text-[#0E745E]" />Who Is This Course For?</h2>
            <p className="text-[#071A16]/75 text-lg">{course.targetAudience}</p>
          </section>

          <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
            <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-2"><CheckCircle className="w-6 h-6 text-[#0E745E]" />What You&apos;ll Learn</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {course.learningOutcomes.map(outcome => (
                <div key={outcome.id} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-[#0E745E] mt-0.5 flex-shrink-0" />
                  <p className="text-[#071A16]/75">{outcome.description}</p>
                </div>
              ))}
            </div>
          </section>

          {course.syllabus && course.syllabus.length > 0 && (
            <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
              <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-2"><Calendar className="w-6 h-6 text-[#0E745E]" />Course Syllabus ({course.syllabus.length} Weeks)</h2>
              <div className="space-y-4">
                {course.syllabus.map(week => (
                  <div key={week.week} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-5 hover:border-[#0E745E]/50 transition-all">
                    <h3 className="text-lg font-semibold text-[#0E745E] mb-2">Week {week.week}: {week.title}</h3>
                    <ul className="space-y-2">
                      {week.topics.map((topic, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[#071A16]/75">
                          <span className="text-[#0E745E] mt-1">•</span><span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Class Format Section - Conditional */}
          {course.classFormat && (course.classFormat.duration || course.classFormat.mode?.length > 0 || course.classFormat.materials?.length > 0) && (
            <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
              <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-2"><Video className="w-6 h-6 text-[#0E745E]" />Class Format</h2>
              <div className="space-y-4">
                {course.classFormat.duration && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Duration</h3>
                    <p className="text-[#071A16]/75">{course.classFormat.duration}</p>
                  </div>
                )}
                {course.classFormat.mode && course.classFormat.mode.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Mode</h3>
                    <div className="flex flex-wrap gap-2">
                      {course.classFormat.mode.map((mode, idx) => (
                        <span key={idx} className="px-3 py-1 bg-[#0E745E]/10 border border-[#0E745E]/30 rounded-full text-[#0E745E] text-sm font-semibold">
                          {mode}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {course.classFormat.materials && course.classFormat.materials.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-2">Learning Materials</h3>
                    <ul className="space-y-2">
                      {course.classFormat.materials.map((material, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-[#071A16]/75">
                          <CheckCircle className="w-4 h-4 text-[#0E745E]" />
                          {material}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Requirements Section - Conditional */}
          {course.requirements && course.requirements.length > 0 && (
            <section className="card bg-white border border-[#E5E7EB] rounded-3xl p-6">
              <h2 className="font-display text-2xl font-bold mb-6 flex items-center gap-2"><BookOpen className="w-6 h-6 text-[#0E745E]" />Requirements</h2>
              <ul className="space-y-3">
                {course.requirements.map((req, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[#071A16]/75">
                    <span className="text-[#0E745E] text-xl">→</span>
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ─── Enrollment Section ─── */}
          <section id="enroll-section" className="bg-[#071A16] text-white border border-[#C89B3C]/40 rounded-3xl p-8">
            <div className="text-center mb-8">
              <Shield className="w-10 h-10 text-[#E5B85B] mx-auto mb-3" />
              <h2 className="font-display text-3xl font-bold mb-2">
                {enrolled ? 'Enrolment Requested!' : (isFree ? 'Enroll for Free' : 'Choose Your Plan & Enroll')}
              </h2>
              <p className="text-white/70 max-w-lg mx-auto">
                {enrolled
                  ? 'Your request is with the academy. Complete it on WhatsApp to book your free trial and confirm your plan — and you can start your trial lesson below.'
                  : 'Select a plan that fits your schedule and begin your learning journey today.'}
              </p>
              {!enrolled && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#0E745E]/20 border border-[#0E745E]/40 text-[#7fd4bd] px-4 py-2 text-sm font-bold">
                  <Shield className="w-4 h-4" />
                  Free 1-on-1 Trial First — your first trial lesson is completely free, before you pay anything.
                </p>
              )}
            </div>

            {enrolled ? (
              <div className="text-center">
                <div className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E745E]/25 border border-[#0E745E]/50 rounded-xl text-[#7fd4bd] font-bold mb-6">
                  <CheckCircle className="w-5 h-5" />
                  Enrolment requested
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <a
                    href={whatsappEnrolUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-8 py-4 bg-[#0E745E] hover:bg-[#0A5948] rounded-2xl text-white font-bold text-lg transition-all shadow-lg flex items-center gap-3"
                  >
                    <MessageCircle className="w-6 h-6" />
                    Complete on WhatsApp
                  </a>
                  <button
                    onClick={handleLaunchCourse}
                    className="px-8 py-4 bg-white/10 border border-white/20 rounded-2xl text-white font-bold text-lg hover:bg-white/20 transition-all flex items-center gap-3"
                  >
                    <Play className="w-6 h-6" />
                    Start Free Trial Lesson
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Monthly / Yearly toggle */}
                <div className="flex justify-center mb-8">
                  <div className="inline-flex rounded-full border border-white/20 bg-white/10 p-1" role="tablist" aria-label="Billing cycle">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={billingCycle === 'monthly'}
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                        billingCycle === 'monthly' ? 'bg-white text-[#071A16]' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      Monthly
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={billingCycle === 'yearly'}
                      onClick={() => setBillingCycle('yearly')}
                      className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                        billingCycle === 'yearly' ? 'bg-white text-[#071A16]' : 'text-white/70 hover:text-white'
                      }`}
                    >
                      Yearly · save 2 months
                    </button>
                  </div>
                </div>

                {/* Pricing Plans — the three PLAN_TIERS */}
                <div className={`grid gap-4 mb-8 ${course.pricing.length === 1 ? 'max-w-md mx-auto' : course.pricing.length === 2 ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
                  {PLAN_TIERS.map((tier, idx) => {
                    const plan = course.pricing[idx];
                    if (!plan) return null;
                    const isSelected = selectedPlan === idx;
                    const isPlanFree = plan.pricePerMonth === 0;
                    return (
                      <button
                        key={tier.id}
                        onClick={() => setSelectedPlan(idx)}
                        className={`text-left p-6 rounded-2xl border-2 transition-all ${
                          isSelected
                            ? 'border-[#C89B3C] bg-[#C89B3C]/10 shadow-lg'
                            : 'border-white/15 bg-white/5 hover:border-white/30 hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-[#C89B3C]' : 'border-white/40'}`}>
                            {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-[#C89B3C]" />}
                          </div>
                          {idx === 1 && course.pricing.length > 2 && (
                            <span className="px-2 py-0.5 bg-[#C89B3C] text-[#071A16] text-xs font-bold rounded-full">POPULAR</span>
                          )}
                        </div>
                        <p className="text-3xl font-bold text-white mb-1">
                          {isPlanFree ? 'Free' : `$${displayPrice(idx)}`}
                          {!isPlanFree && <span className="text-sm text-white/60 font-normal">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>}
                        </p>
                        <p className="text-sm font-bold text-white">{tier.name}</p>
                        <p className="text-sm text-white/65">{plan.label}</p>
                        <p className="text-xs text-white/50 mt-1">{tier.sessionsPerWeek} live sessions per week</p>
                      </button>
                    );
                  })}
                </div>

                {/* Enroll + free trial CTAs */}
                <div className="text-center">
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <button
                      onClick={handleEnroll}
                      disabled={enrolling}
                      className="px-10 py-4 bg-[#0E745E] hover:bg-[#0A5948] rounded-2xl text-white font-bold text-lg transition-all shadow-lg flex items-center gap-3 disabled:opacity-60"
                    >
                      <CreditCard className="w-6 h-6" />
                      {enrolling ? 'Sending request…' : (isFree ? 'Enroll for Free' : `Enroll — $${displayPrice(selectedPlan)}/${billingCycle === 'monthly' ? 'month' : 'year'}`)}
                    </button>
                    <Link
                      to="/start"
                      className="px-10 py-4 bg-white text-[#071A16] rounded-2xl font-bold text-lg hover:bg-[#FAF8F3] transition-all shadow-lg flex items-center gap-3"
                    >
                      <Play className="w-6 h-6" />
                      Start Free Trial
                    </Link>
                  </div>
                  <p className="text-xs text-white/50 mt-4">
                    No payment now — your request goes to the academy, then you book your free trial and confirm your plan on WhatsApp.
                  </p>
                  {enrollError && (
                    <p className="text-sm text-red-300 mt-3 flex items-center justify-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      We could not send your request. Please try again, or message us directly on WhatsApp.
                    </p>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      <PublicFooter />
    </div>
  );
};

export default CourseDetailPage;

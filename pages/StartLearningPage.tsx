import React, { useMemo, useState } from 'react';
import { CheckCircle2, GraduationCap, Users, User, ArrowLeft, ArrowRight, MessageCircle, Globe, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { PLAN_TIERS } from '../data/courses';

type Role = 'learner' | 'parent' | 'teacher';
type Pillar = 'quran' | 'skills';
type Language = 'en' | 'fa' | 'ar' | 'ps' | 'ur';
type TeacherGender = 'male' | 'female' | 'any';
type BillingCycle = 'monthly' | 'yearly';

const WHATSAPP_URL = 'https://wa.me/923195807382';

const ROLE_OPTIONS: { id: Role; title: string; description: string; icon: typeof User }[] = [
  { id: 'learner', title: 'Learner', description: 'I want to learn Quran, Tajweed or a new skill myself.', icon: User },
  { id: 'parent', title: 'Parent Enrolling Child', description: 'I want to enrol my child with a safe, guided teacher.', icon: Users },
  { id: 'teacher', title: 'Teacher Applying', description: 'I want to teach with Mohammadi Academy.', icon: GraduationCap },
];

const TRACK_OPTIONS: { id: Pillar; title: string; description: string }[] = [
  {
    id: 'quran',
    title: 'Quran & Sacred Sciences',
    description: 'Quran, Tajweed, Hifz, Tafsir, Arabic & Islamic Studies.',
  },
  {
    id: 'skills',
    title: 'Youth & Future Skills',
    description: 'Science, technology, languages, business & life skills.',
  },
];

const LANGUAGE_OPTIONS: { id: Language; label: string; native: string }[] = [
  { id: 'en', label: 'English', native: 'English' },
  { id: 'fa', label: 'Persian (Dari)', native: 'فارسی / دری' },
  { id: 'ar', label: 'Arabic', native: 'العربية' },
  { id: 'ps', label: 'Pashto', native: 'پښتو' },
  { id: 'ur', label: 'Urdu', native: 'اردو' },
];

const GENDER_OPTIONS: { id: TeacherGender; label: string; description: string }[] = [
  { id: 'male', label: 'Male', description: 'A male teacher' },
  { id: 'female', label: 'Female', description: 'A female teacher' },
  { id: 'any', label: 'No preference', description: 'Either is fine' },
];

const COMMON_TIMEZONES = [
  'Asia/Kabul', 'Asia/Karachi', 'Asia/Dubai', 'Asia/Riyadh', 'Asia/Tehran',
  'Europe/London', 'Europe/Berlin', 'Europe/Istanbul', 'America/New_York',
  'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Toronto',
  'Australia/Sydney', 'Asia/Kuala_Lumpur', 'Asia/Jakarta', 'Africa/Cairo',
];

const STEP_LABELS = ['Your Role', 'Your Preferences', 'Your Plan'];

const StartLearningPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);

  // Step 1
  const [role, setRole] = useState<Role | null>(null);

  // Step 2
  const [track, setTrack] = useState<Pillar | null>(null);
  const [language, setLanguage] = useState<Language | null>(null);
  const [teacherGender, setTeacherGender] = useState<TeacherGender | null>(null);
  const detectedTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kabul';
    } catch {
      return 'Asia/Kabul';
    }
  }, []);
  const [timezone, setTimezone] = useState<string>(detectedTimezone);

  // Step 3
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [freeTrial, setFreeTrial] = useState(false);

  const step1Valid = role !== null;
  const step2Valid = track !== null && language !== null && teacherGender !== null && timezone.trim().length > 0;
  const step3Valid = freeTrial || selectedPlan !== null;

  const selectedTier = PLAN_TIERS.find(t => t.id === selectedPlan) ?? null;

  const summaryText = () => {
    const roleLabel = ROLE_OPTIONS.find(r => r.id === role)?.title ?? '';
    const trackLabel = TRACK_OPTIONS.find(t => t.id === track)?.title ?? '';
    const langLabel = LANGUAGE_OPTIONS.find(l => l.id === language)?.label ?? '';
    const genderLabel = GENDER_OPTIONS.find(g => g.id === teacherGender)?.label ?? '';
    const planLabel = freeTrial
      ? '100% Free Trial (no plan yet)'
      : selectedTier
        ? `${selectedTier.name} — $${billingCycle === 'monthly' ? selectedTier.monthly : selectedTier.yearly}/${billingCycle === 'monthly' ? 'month' : 'year'}`
        : 'No plan selected';
    return `Assalamu alaikum, I want to start learning at Mohammadi Academy.\nRole: ${roleLabel}\nTrack: ${trackLabel}\nLanguage: ${langLabel}\nTeacher preference: ${genderLabel}\nTimezone: ${timezone}\nPlan: ${planLabel}\nPlease confirm my free trial.`;
  };

  const whatsappUrl = `${WHATSAPP_URL}?text=${encodeURIComponent(summaryText())}`;

  const goNext = () => {
    if (step === 1 && step1Valid) setStep(2);
    else if (step === 2 && step2Valid) setStep(3);
    else if (step === 3 && step3Valid) setSubmitted(true);
  };

  const OptionButton: React.FC<{
    selected: boolean;
    onClick: () => void;
    title: string;
    description?: string;
    icon?: React.ReactNode;
  }> = ({ selected, onClick, title, description, icon }) => (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full text-left rounded-2xl border px-5 py-4 transition-all ${
        selected
          ? 'border-[#0E745E] bg-[#0E745E]/[0.07] shadow-md shadow-[#0E745E]/10'
          : 'border-[#E5E7EB] bg-white hover:border-[#0E745E]/50'
      }`}
    >
      <span className="flex items-center gap-3">
        {icon && (
          <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
            selected ? 'bg-[#0E745E] text-white' : 'bg-[#FAF8F3] border border-[#E5E7EB] text-[#0E745E]'
          }`}>
            {icon}
          </span>
        )}
        <span>
          <span className="block font-bold text-[#071A16]">{title}</span>
          {description && <span className="block text-sm text-[#071A16]/60 mt-0.5">{description}</span>}
        </span>
        <span className={`ml-auto w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
          selected ? 'border-[#0E745E]' : 'border-[#071A16]/25'
        }`}>
          {selected && <span className="w-2.5 h-2.5 rounded-full bg-[#0E745E]" />}
        </span>
      </span>
    </button>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F3] font-sans text-[#071A16]">
      <PublicNavbar />

      <main className="max-w-4xl mx-auto px-6 pt-14 pb-20">
        <div className="text-center mb-10">
          <span className="eyebrow">Start Learning</span>
          <h1 className="font-display text-4xl sm:text-5xl font-bold mt-4">Book your free trial in 3 steps</h1>
          <p className="text-[#071A16]/65 mt-4 max-w-xl mx-auto">
            Tell us who is learning and what you need — we will match you with a teacher and confirm your free trial on WhatsApp.
          </p>
        </div>

        {/* Progress indicator */}
        <ol className="flex items-center gap-2 sm:gap-3 mb-10" aria-label="Progress">
          {STEP_LABELS.map((label, idx) => {
            const n = idx + 1;
            const isDone = submitted || step > n;
            const isCurrent = step === n && !submitted;
            return (
              <li key={label} className="flex-1">
                <div className="flex items-center gap-2">
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                    isDone ? 'bg-[#0E745E] text-white' : isCurrent ? 'bg-[#071A16] text-white' : 'bg-white border border-[#E5E7EB] text-[#071A16]/50'
                  }`}>
                    {isDone ? <CheckCircle2 size={17} /> : n}
                  </span>
                  <span className={`text-xs sm:text-sm font-bold ${isCurrent || isDone ? 'text-[#071A16]' : 'text-[#071A16]/45'}`}>
                    {label}
                  </span>
                </div>
                <div className={`h-1 rounded-full mt-2 ${isDone || isCurrent ? 'bg-[#0E745E]' : 'bg-[#E5E7EB]'}`} />
              </li>
            );
          })}
        </ol>

        {submitted ? (
          /* ─── Confirmation state (no backend) ─── */
          <section className="bg-white border border-[#E5E7EB] rounded-3xl p-8 text-center shadow-sm">
            <span className="inline-flex w-16 h-16 rounded-full bg-[#0E745E]/10 text-[#0E745E] items-center justify-center mb-5">
              <CheckCircle2 size={32} />
            </span>
            <h2 className="font-display text-3xl font-bold">You&apos;re all set!</h2>
            <p className="text-[#071A16]/65 mt-3 max-w-lg mx-auto">
              Here is what you chose. Send it to us on WhatsApp and we will confirm your free trial lesson and match you with a teacher.
            </p>
            <dl className="text-left max-w-md mx-auto mt-8 space-y-3 bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-6 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-[#071A16]/55 font-semibold">Role</dt><dd className="font-bold text-right">{ROLE_OPTIONS.find(r => r.id === role)?.title}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#071A16]/55 font-semibold">Track</dt><dd className="font-bold text-right">{TRACK_OPTIONS.find(t => t.id === track)?.title}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#071A16]/55 font-semibold">Language</dt><dd className="font-bold text-right">{LANGUAGE_OPTIONS.find(l => l.id === language)?.label}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#071A16]/55 font-semibold">Teacher</dt><dd className="font-bold text-right">{GENDER_OPTIONS.find(g => g.id === teacherGender)?.label}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#071A16]/55 font-semibold">Timezone</dt><dd className="font-bold text-right">{timezone}</dd></div>
              <div className="flex justify-between gap-4 border-t border-[#E5E7EB] pt-3"><dt className="text-[#071A16]/55 font-semibold">Plan</dt><dd className="font-bold text-right">{freeTrial ? '100% Free Trial' : selectedTier ? `${selectedTier.name} — $${billingCycle === 'monthly' ? selectedTier.monthly : selectedTier.yearly}/${billingCycle === 'monthly' ? 'mo' : 'yr'}` : '—'}</dd></div>
            </dl>
            <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full font-bold transition-colors"
              >
                <MessageCircle size={18} />
                Confirm on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => { setSubmitted(false); setStep(1); }}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-[#071A16]/15 rounded-full font-bold text-[#071A16] hover:bg-white transition-colors"
              >
                Start over
              </button>
            </div>
          </section>
        ) : (
          <section className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 shadow-sm">
            {step === 1 && (
              <div>
                <h2 className="font-display text-2xl font-bold">Step 1 — Select your role</h2>
                <p className="text-[#071A16]/60 text-sm mt-1 mb-6">Who is this for?</p>
                <div className="space-y-3">
                  {ROLE_OPTIONS.map(option => (
                    <OptionButton
                      key={option.id}
                      selected={role === option.id}
                      onClick={() => setRole(option.id)}
                      title={option.title}
                      description={option.description}
                      icon={<option.icon size={18} />}
                    />
                  ))}
                </div>
                {role === 'teacher' && (
                  <p className="mt-5 flex items-start gap-2 text-sm text-[#071A16]/65 bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-4">
                    <ShieldCheck size={17} className="text-[#0E745E] mt-0.5 flex-shrink-0" />
                    Teacher applications are free — finish the 3 steps and we will contact you about verification and onboarding.
                  </p>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-display text-2xl font-bold">Step 2 — Choose your track &amp; preferences</h2>
                <p className="text-[#071A16]/60 text-sm mt-1 mb-6">We use this to match you with the right teacher.</p>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#071A16]/50 mb-3">Track</p>
                <div className="grid sm:grid-cols-2 gap-3 mb-7">
                  {TRACK_OPTIONS.map(option => (
                    <OptionButton
                      key={option.id}
                      selected={track === option.id}
                      onClick={() => setTrack(option.id)}
                      title={option.title}
                      description={option.description}
                    />
                  ))}
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#071A16]/50 mb-3">Preferred language</p>
                <div className="flex flex-wrap gap-2 mb-7">
                  {LANGUAGE_OPTIONS.map(option => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setLanguage(option.id)}
                      aria-pressed={language === option.id}
                      className={`rounded-full border px-4 py-2.5 text-sm font-bold transition-all ${
                        language === option.id
                          ? 'border-[#0E745E] bg-[#0E745E] text-white'
                          : 'border-[#E5E7EB] bg-white text-[#071A16]/70 hover:border-[#0E745E]/50 hover:text-[#0E745E]'
                      }`}
                    >
                      {option.label} <span className="font-normal opacity-70">· {option.native}</span>
                    </button>
                  ))}
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#071A16]/50 mb-3">Teacher gender preference</p>
                <div className="grid sm:grid-cols-3 gap-3 mb-7">
                  {GENDER_OPTIONS.map(option => (
                    <OptionButton
                      key={option.id}
                      selected={teacherGender === option.id}
                      onClick={() => setTeacherGender(option.id)}
                      title={option.label}
                      description={option.description}
                    />
                  ))}
                </div>

                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#071A16]/50 mb-3 flex items-center gap-2">
                  <Globe size={14} /> Your timezone
                </p>
                <p className="text-sm text-[#071A16]/60 mb-2">
                  Auto-detected as <strong className="text-[#071A16]">{detectedTimezone}</strong>. Change it if it is wrong:
                </p>
                <div className="flex gap-2">
                  <select
                    value={COMMON_TIMEZONES.includes(timezone) ? timezone : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') setTimezone(e.target.value);
                    }}
                    className="flex-1 min-w-0 px-4 py-3 bg-white border border-[#E5E7EB] rounded-xl text-sm text-[#071A16] focus:border-[#0E745E] focus:outline-none"
                    aria-label="Timezone"
                  >
                    {COMMON_TIMEZONES.map(tz => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                    {!COMMON_TIMEZONES.includes(timezone) && <option value="__custom__">{timezone} (custom)</option>}
                  </select>
                  <div className="relative">
                    <Clock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#071A16]/40 pointer-events-none" />
                    <input
                      type="text"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="Asia/Kabul"
                      aria-label="Timezone (type to override)"
                      className="w-40 sm:w-48 pl-10 pr-3 py-3 bg-white border border-[#E5E7EB] rounded-xl text-sm text-[#071A16] focus:border-[#0E745E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-display text-2xl font-bold">Step 3 — Select your plan</h2>
                <p className="text-[#071A16]/60 text-sm mt-1 mb-6">
                  Pick a plan — or book your 100% free trial first and decide after your trial lesson.
                </p>

                <div className="flex justify-center mb-6">
                  <div className="inline-flex rounded-full border border-[#E5E7EB] bg-[#FAF8F3] p-1" role="tablist" aria-label="Billing cycle">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={billingCycle === 'monthly'}
                      onClick={() => setBillingCycle('monthly')}
                      className={`px-5 py-2 text-xs font-bold uppercase tracking-wider rounded-full transition-all ${
                        billingCycle === 'monthly' ? 'bg-[#071A16] text-white' : 'text-[#071A16]/60 hover:text-[#071A16]'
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
                        billingCycle === 'yearly' ? 'bg-[#071A16] text-white' : 'text-[#071A16]/60 hover:text-[#071A16]'
                      }`}
                    >
                      Yearly · save 2 months
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 mb-5">
                  {PLAN_TIERS.map(tier => {
                    const isSelected = selectedPlan === tier.id && !freeTrial;
                    const price = billingCycle === 'monthly' ? tier.monthly : tier.yearly;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => { setSelectedPlan(tier.id); setFreeTrial(false); }}
                        aria-pressed={isSelected}
                        className={`text-left rounded-2xl border p-5 transition-all ${
                          isSelected
                            ? 'border-[#0E745E] bg-[#0E745E]/[0.07] shadow-md shadow-[#0E745E]/10'
                            : 'border-[#E5E7EB] bg-white hover:border-[#0E745E]/50'
                        }`}
                      >
                        <span className="flex items-center justify-between">
                          <span className="font-display text-lg font-bold">{tier.name}</span>
                          {tier.id === 'growth' && (
                            <span className="px-2 py-0.5 bg-[#C89B3C] text-white text-[10px] font-bold rounded-full">POPULAR</span>
                          )}
                        </span>
                        <span className="block mt-2">
                          <span className="font-display text-3xl font-bold text-[#0E745E]">${price}</span>
                          <span className="text-sm text-[#071A16]/55">/{billingCycle === 'monthly' ? 'month' : 'year'}</span>
                        </span>
                        <span className="block text-sm text-[#071A16]/65 mt-2">{tier.sessionsPerWeek} live sessions per week</span>
                        <span className="block text-xs text-[#071A16]/50 mt-1">1-on-1 · {tier.id === 'advanced' ? 'daily progress' : 'weekly progress'} check</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => { setFreeTrial(true); setSelectedPlan(null); }}
                  aria-pressed={freeTrial}
                  className={`w-full rounded-2xl border-2 border-dashed px-5 py-5 transition-all flex items-center gap-4 text-left ${
                    freeTrial
                      ? 'border-[#0E745E] bg-[#0E745E]/[0.07]'
                      : 'border-[#0E745E]/40 bg-[#0E745E]/[0.03] hover:border-[#0E745E]'
                  }`}
                >
                  <span className="w-11 h-11 rounded-full bg-[#0E745E] text-white flex items-center justify-center flex-shrink-0">
                    <Sparkles size={20} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-bold text-[#071A16]">Book 100% Free Trial First</span>
                    <span className="block text-sm text-[#071A16]/60 mt-0.5">Meet your teacher, take a real lesson, and choose a plan afterwards. No payment now.</span>
                  </span>
                  <span className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${freeTrial ? 'border-[#0E745E]' : 'border-[#071A16]/25'}`}>
                    {freeTrial && <span className="w-2.5 h-2.5 rounded-full bg-[#0E745E]" />}
                  </span>
                </button>

                {role === 'teacher' && (
                  <p className="mt-4 text-sm text-[#071A16]/60">
                    Applying as a teacher? Choose the free trial option above — teacher applications are free and we will contact you about verification.
                  </p>
                )}
              </div>
            )}

            {/* Navigation + WhatsApp quick help */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-[#E5E7EB]">
              <div className="flex gap-3 w-full sm:w-auto">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    className="inline-flex items-center gap-2 px-6 py-3 border border-[#071A16]/15 rounded-full font-bold text-sm text-[#071A16] hover:bg-white transition-colors"
                  >
                    <ArrowLeft size={16} /> Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={goNext}
                  disabled={step === 1 ? !step1Valid : step === 2 ? !step2Valid : !step3Valid}
                  className="inline-flex items-center gap-2 px-8 py-3 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-full font-bold text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {step === 3 ? 'See my summary' : 'Continue'} <ArrowRight size={16} />
                </button>
              </div>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#0E745E] hover:text-[#0A5948] transition-colors"
              >
                <MessageCircle size={16} />
                Need help? Chat on WhatsApp
              </a>
            </div>
          </section>
        )}
      </main>

      <PublicFooter />
    </div>
  );
};

export default StartLearningPage;

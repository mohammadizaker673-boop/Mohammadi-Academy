import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStudentByUserId, getTeacherById } from '../../services/db';
import { TRANSLATIONS } from '../../constants';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  Award,
  BadgeCheck,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  DollarSign,
  Download,
  Flame,
  GraduationCap,
  Languages,
  Lock,
  MapPin,
  Globe,
  Mic,
  Sparkles,
  TrendingUp,
  Video,
} from 'lucide-react';
import { downloadCertificatePdf } from '../../utils/certificatePdf';
import { issueCertificate, listCertificatesForStudent } from '../../services/certificateService';
import { CertificateRecord } from '../../types/certificate.types';
import { AccessiblePremiumCourseCard } from '../../types/course-access.types';
import { listAccessiblePremiumCoursesForUser } from '../../services/courseAccessService';
import {
  canJoinLiveClass,
  listStudentUpcomingLiveClasses,
  type LiveClassSession,
} from '../../services/liveClassService';
import {
  assignments as mockAssignments,
  certificates as mockCertificates,
  hifzProgress,
  nextClass,
  tajweedScores,
} from '../../data/dashboardMock';

interface StudentData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  studentType: 'online' | 'offline';
  currentCourse: string;
  level: string;
  enrollmentDate: string;
  assignedTeacherId: string | null;
  schedule: {
    days: string[];
    timeSlot: string;
    meetingLink?: string;
  };
  progress: {
    currentSurah: string;
    currentAyah: number;
    memorizedSurahs: string[];
    completionPercentage: number;
  };
  monthlyFee: number;
  status: string;
}

interface TeacherData {
  fullName: string;
  email: string;
  phone: string;
}

const lightCard =
  'bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(7,26,22,0.06)]';
const sectionTitle = 'font-display text-xl sm:text-2xl font-bold text-[#071A16]';

const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = TRANSLATIONS[language]?.dashboard?.student || TRANSLATIONS['en'].dashboard?.student;
  const [student, setStudent] = useState<StudentData | null>(null);
  const [teacher, setTeacher] = useState<TeacherData | null>(null);
  const [premiumCourses, setPremiumCourses] = useState<AccessiblePremiumCourseCard[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [upcomingLiveClasses, setUpcomingLiveClasses] = useState<LiveClassSession[]>([]);
  const [loading, setLoading] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [assignmentState, setAssignmentState] = useState(mockAssignments);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dir = TRANSLATIONS[language]?.dir || 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  // Live ticking clock for the Next Live Class countdown.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  // Combined single useEffect for all data fetching
  useEffect(() => {
    if (!user) return;

    setLoading(true);
    Promise.all([
      fetchStudentData(),
      loadPremiumCourses(),
    ]).catch(err => console.error('Dashboard load error:', err)).finally(() => setLoading(false));
  }, [user]);

  const loadPremiumCourses = async () => {
    if (!user) return;
    try {
      const items = await listAccessiblePremiumCoursesForUser({
        userId: user.uid,
        role: 'student'
      });
      setPremiumCourses(items.slice(0, 6));
    } catch (error) {
      console.error('Failed to load premium courses:', error);
    }
  };

  const fetchStudentData = async () => {
    if (!user) return;

    try {
      const studentData = await getStudentByUserId(user.uid);
      if (studentData) {
        setStudent(studentData as unknown as StudentData);
        if (studentData.assignedTeacherId) {
          getTeacherById(studentData.assignedTeacherId).then(teacherDoc => {
            if (teacherDoc) setTeacher(teacherDoc as unknown as TeacherData);
          }).catch(err => console.error('Failed to load teacher:', err));

          listStudentUpcomingLiveClasses(studentData.assignedTeacherId)
            .then((sessions) => {
              const activeSessions = sessions
                .filter((session) => new Date(session.endsAt).getTime() >= Date.now())
                .slice(0, 4);
              setUpcomingLiveClasses(activeSessions);
            })
            .catch((sessionError) => console.error('Failed to load live classes:', sessionError));
        }

        // Lazy load certificates
        loadCertificates(studentData.id).catch(err => console.error('Failed to load certificates:', err));
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const loadCertificates = async (studentId: string): Promise<void> => {
    try {
      const items = await listCertificatesForStudent(studentId);
      setCertificates(items);
    } catch (error) {
      console.error('Failed to load certificates:', error);
    }
  };

  const handleIssueCertificate = async () => {
    if (!student || !user) return;
    try {
      await issueCertificate({
        userId: user.uid,
        studentId: student.id,
        courseTitle: student.currentCourse || 'Tajweed Foundations',
        achievement: 'Completed with strong recitation accuracy'
      });
      await loadCertificates(student.id);
    } catch (error) {
      console.error('Failed to issue certificate:', error);
    }
  };

  if (loading) {
    return (
      <div className="-m-8 -mt-24 min-h-screen bg-[#FAF8F3] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0E745E] border-t-transparent"></div>
      </div>
    );
  }

  // --- Next Live Class countdown (sample data) ---
  const remaining = Math.max(0, nextClass.startsAt - now);
  const cdHours = Math.floor(remaining / 3600000);
  const cdMins = Math.floor((remaining % 3600000) / 60000);
  const cdSecs = Math.floor((remaining % 60000) / 1000);
  const countdown = `${String(cdHours).padStart(2, '0')}:${String(cdMins).padStart(2, '0')}:${String(cdSecs).padStart(2, '0')}`;

  const doneAssignments = assignmentState.filter(a => a.done).length;

  const statCards = [
    {
      title: 'Course',
      value: student?.currentCourse || 'Not Assigned',
      subtitle: `${student?.level || 'Beginner'} Level`,
      icon: BookOpen,
      tile: 'bg-[#0E745E]/10 text-[#0E745E]',
    },
    {
      title: 'Progress',
      value: `${student?.progress?.completionPercentage || 0}%`,
      subtitle: `${student?.progress?.memorizedSurahs?.length || 0} Surahs memorized`,
      icon: TrendingUp,
      tile: 'bg-[#C89B3C]/10 text-[#C89B3C]',
    },
    {
      title: 'Attendance',
      value: '92%',
      subtitle: 'Last 30 days',
      icon: Calendar,
      tile: 'bg-[#0E745E]/10 text-[#0E745E]',
    },
    {
      title: 'Monthly Fee',
      value: `$${student?.monthlyFee || 0}`,
      subtitle: student?.status === 'active' ? 'Paid' : 'Pending',
      icon: DollarSign,
      tile: 'bg-[#C89B3C]/10 text-[#C89B3C]',
    },
  ];

  const completion = student?.progress?.completionPercentage || 0;
  const journeySteps = [
    { label: 'Beginner Foundations', threshold: 10 },
    { label: 'Tajweed Mastery', threshold: 40 },
    { label: 'Memorization Track', threshold: 65 },
    { label: 'Tafsir & Meaning', threshold: 85 },
    { label: 'Certification', threshold: 100 }
  ];
  const activeStepIndex = journeySteps.findIndex(step => completion < step.threshold);
  const currentStepIndex = activeStepIndex === -1 ? journeySteps.length - 1 : activeStepIndex;

  const tajweedItems = [
    { label: 'Makharij', score: tajweedScores.makharij },
    { label: 'Ghunnah', score: tajweedScores.ghunnah },
    { label: 'Madd Rules', score: tajweedScores.madd },
    { label: 'Fluency', score: tajweedScores.fluency },
  ];

  return (
    <div className="-m-8 -mt-24 min-h-screen bg-[#FAF8F3] text-[#071A16] p-4 sm:p-8 pt-24">
      <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto">
        {toast && (
          <div className="rounded-xl bg-[#071A16] text-white px-4 py-3 text-sm font-semibold shadow-lg">
            {toast}
          </div>
        )}

        {/* Header */}
        <div>
          <p className="eyebrow text-[#0E745E]">Student Dashboard</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#071A16] mt-1">
            {t?.welcome || 'Welcome back'}{student ? `, ${student.fullName}` : ''}!
          </h1>
          <p className="text-[#071A16]/60 mt-1">{t?.myProgress || 'Continue your Quran learning journey'}</p>
          {!student && (
            <p className="mt-3 rounded-xl bg-[#C89B3C]/10 border border-[#C89B3C]/30 px-4 py-3 text-sm text-[#071A16]/80">
              No student profile is linked to this account yet — please contact the administrator to set one up.
              The sample widgets below show what your dashboard looks like once enrolled.
            </p>
          )}
        </div>

        {/* (a) Next Live Class hero — sample data */}
        <div className="rounded-2xl bg-[#071A16] text-white p-6 sm:p-8 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-[#0E745E]/30 blur-2xl" />
          <div className="absolute -bottom-16 right-32 h-40 w-40 rounded-full bg-[#C89B3C]/20 blur-2xl" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E745E] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" /> Next Live Class
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/80">
                {nextClass.course}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-4">{nextClass.topic}</h2>
            <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-white/80">
              <GraduationCap size={16} className="text-[#E5B85B]" />
              {nextClass.teacher}
              <BadgeCheck size={16} className="text-[#E5B85B]" />
              <span className="text-white/50">·</span>
              <Clock size={15} className="text-white/70" />
              {nextClass.durationMin} minutes
            </p>
            <div className="mt-6 flex flex-wrap items-end gap-4 sm:gap-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Starts in</p>
                <p className="font-display text-4xl sm:text-5xl font-bold tabular-nums mt-1">{countdown}</p>
              </div>
              <Link
                to="/meetings"
                className="btn-emerald inline-flex items-center gap-2"
              >
                <Video size={18} /> Join Live Meeting
              </Link>
            </div>
            <p className="mt-4 text-xs text-white/50">Sample class — join opens 15 minutes before the scheduled time.</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className={`${lightCard} p-5 sm:p-6`}>
                <div className={`inline-flex p-3 rounded-xl ${card.tile}`}>
                  <Icon size={22} />
                </div>
                <h3 className="text-2xl font-bold text-[#071A16] mt-4 break-words">{card.value}</h3>
                <p className="text-sm font-semibold text-[#071A16]/70">{card.title}</p>
                <p className="text-xs text-[#071A16]/45 mt-1">{card.subtitle}</p>
              </div>
            );
          })}
        </div>

        {/* (b) Hifz Tracker + (c) Tajweed Scorecard */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${lightCard} p-6`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className={sectionTitle}>Quran &amp; Hifz Progress</h2>
                <p className="text-sm text-[#071A16]/55 mt-1">Sample progress — Juz {hifzProgress.currentJuz} in progress</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 border border-orange-200 px-3 py-1.5 text-xs font-bold text-orange-700 shrink-0">
                <Flame size={14} /> {hifzProgress.streakDays}-day streak
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-6 text-center">
              <div className="rounded-xl bg-[#FAF8F3] border border-[#E5E7EB] p-3">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#0E745E]">{hifzProgress.juzMemorized}</p>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/55 mt-1">Juz memorized</p>
                <p className="text-xs text-[#071A16]/45">of {hifzProgress.totalJuz}</p>
              </div>
              <div className="rounded-xl bg-[#FAF8F3] border border-[#E5E7EB] p-3">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#C89B3C]">{hifzProgress.juzInRevision}</p>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/55 mt-1">In revision</p>
                <p className="text-xs text-[#071A16]/45">Juz</p>
              </div>
              <div className="rounded-xl bg-[#FAF8F3] border border-[#E5E7EB] p-3">
                <p className="font-display text-2xl sm:text-3xl font-bold text-[#071A16]">{hifzProgress.surahsMemorized}</p>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/55 mt-1">Surahs memorized</p>
                <p className="text-xs text-[#071A16]/45">of {hifzProgress.totalSurahs}</p>
              </div>
            </div>
            <div className="mt-6 space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#071A16]/70">Juz memorized</span>
                  <span className="text-[#0E745E]">{hifzProgress.juzMemorized} / {hifzProgress.totalJuz}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                  <div className="h-full rounded-full bg-[#0E745E]" style={{ width: `${(hifzProgress.juzMemorized / hifzProgress.totalJuz) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1.5">
                  <span className="text-[#071A16]/70">Surahs memorized</span>
                  <span className="text-[#C89B3C]">{hifzProgress.surahsMemorized} / {hifzProgress.totalSurahs}</span>
                </div>
                <div className="h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                  <div className="h-full rounded-full bg-[#C89B3C]" style={{ width: `${(hifzProgress.surahsMemorized / hifzProgress.totalSurahs) * 100}%` }} />
                </div>
              </div>
              <p className="text-sm text-[#071A16]/60">
                Current lesson: <span className="font-semibold text-[#071A16]">Juz {hifzProgress.currentJuz} — Surah Al-Mulk</span>
              </p>
            </div>
          </div>

          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Tajweed Mastery Scorecard</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">Sample scores from your latest assessment</p>
            <div className="space-y-5 mt-6">
              {tajweedItems.map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-sm font-semibold mb-1.5">
                    <span className="text-[#071A16]/80">{item.label}</span>
                    <span className="text-[#0E745E]">{item.score}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#E5E7EB] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0E745E] to-[#C89B3C] transition-all"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 rounded-xl bg-[#0E745E]/5 border border-[#0E745E]/15 p-3 text-sm text-[#071A16]/70">
              Strongest: <span className="font-semibold text-[#071A16]">Madd Rules (88%)</span> ·
              Focus next: <span className="font-semibold text-[#071A16]">Ghunnah (76%)</span>
            </p>
          </div>
        </div>

        {/* (d) Assignments & Audio Practice */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${lightCard} p-6`}>
            <div className="flex items-center justify-between">
              <h2 className={sectionTitle}>Assignments &amp; Audio Practice</h2>
              <span className="text-xs font-bold text-[#0E745E]">{doneAssignments}/{assignmentState.length} done</span>
            </div>
            <p className="text-sm text-[#071A16]/55 mt-1">Today&apos;s homework checklist (sample)</p>
            <div className="space-y-3 mt-5">
              {assignmentState.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setAssignmentState(prev =>
                      prev.map(a => (a.id === item.id ? { ...a, done: !a.done } : a))
                    )
                  }
                  className={`w-full flex items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                    item.done ? 'border-[#0E745E]/30 bg-[#0E745E]/5' : 'border-[#E5E7EB] bg-white hover:border-[#0E745E]/40'
                  }`}
                >
                  {item.done ? (
                    <CheckCircle2 size={20} className="text-[#0E745E] shrink-0 mt-0.5" />
                  ) : (
                    <Circle size={20} className="text-[#071A16]/30 shrink-0 mt-0.5" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-semibold ${item.done ? 'line-through text-[#071A16]/45' : 'text-[#071A16]'}`}>
                      {item.title}
                    </span>
                    <span className="block text-xs text-[#071A16]/55 mt-0.5">{item.detail}</span>
                  </span>
                  <span className="text-[11px] font-bold text-[#071A16]/45 shrink-0">{item.due}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Practice Tools</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">Record, build and practise with AI</p>
            <div className="space-y-4 mt-5">
              <Link
                to="/create-course"
                className="flex items-center gap-4 rounded-xl border border-[#E5E7EB] p-4 hover:border-[#0E745E]/50 hover:bg-[#0E745E]/5 transition-colors"
              >
                <span className="p-3 rounded-xl bg-[#0E745E]/10 text-[#0E745E] shrink-0">
                  <Sparkles size={22} />
                </span>
                <span>
                  <span className="block font-bold text-[#071A16]">AI Course Studio</span>
                  <span className="block text-sm text-[#071A16]/55 mt-0.5">Build a personal revision course from your lessons</span>
                </span>
              </Link>
              <Link
                to="/learn-arabic"
                className="flex items-center gap-4 rounded-xl border border-[#E5E7EB] p-4 hover:border-[#0E745E]/50 hover:bg-[#0E745E]/5 transition-colors"
              >
                <span className="p-3 rounded-xl bg-[#C89B3C]/10 text-[#C89B3C] shrink-0">
                  <Languages size={22} />
                </span>
                <span>
                  <span className="block font-bold text-[#071A16]">Arabic Learning Platform</span>
                  <span className="block text-sm text-[#071A16]/55 mt-0.5">Letters, joining and recitation practice</span>
                </span>
              </Link>
              <div className="flex items-center gap-4 rounded-xl border border-[#E5E7EB] p-4">
                <span className="p-3 rounded-xl bg-[#071A16]/5 text-[#071A16] shrink-0">
                  <Mic size={22} />
                </span>
                <span>
                  <span className="block font-bold text-[#071A16]">Record your recitation</span>
                  <span className="block text-sm text-[#071A16]/55 mt-0.5">Audio practice is attached to each assignment above</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* (e) Certificates Wallet — sample milestones */}
        <div className={`${lightCard} p-6`}>
          <h2 className={sectionTitle}>Certificates Wallet</h2>
          <p className="text-sm text-[#071A16]/55 mt-1">Sample milestone certificates — verified downloads</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-5">
            {mockCertificates.map((cert) => (
              <div
                key={cert.id}
                className={`rounded-xl border p-4 flex flex-col ${
                  cert.status === 'verified' ? 'border-[#C89B3C]/40 bg-[#C89B3C]/5' : 'border-[#E5E7EB] bg-[#FAF8F3]'
                }`}
              >
                <Award size={26} className={cert.status === 'verified' ? 'text-[#C89B3C]' : 'text-[#071A16]/30'} />
                <p className="font-bold text-[#071A16] mt-3">{cert.title}</p>
                <p className="text-xs text-[#071A16]/55 mt-1">
                  {cert.status === 'verified' ? `Issued ${cert.date}` : 'In progress — keep going!'}
                </p>
                {cert.status === 'verified' ? (
                  <button
                    type="button"
                    onClick={() => {
                      downloadCertificatePdf({
                        studentName: student?.fullName || 'Sample Learner',
                        courseTitle: cert.title,
                        achievement: 'Completed with strong recitation accuracy',
                        issueDate: cert.date,
                      });
                      setToast(`Downloading your ${cert.title} certificate (sample).`);
                    }}
                    className="mt-4 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#0E745E] text-white text-xs font-bold hover:bg-[#0A5948] transition-colors"
                  >
                    <Download size={14} /> Download PDF
                  </button>
                ) : (
                  <span className="mt-4 inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#E5E7EB] text-[#071A16]/50 text-xs font-bold">
                    <Lock size={14} /> Not yet earned
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {student && (
          <>
            {/* Student Journey */}
            <div className={`${lightCard} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className={sectionTitle}>Student Journey</h2>
                  <p className="text-sm text-[#071A16]/55">Current stage: {journeySteps[currentStepIndex]?.label}</p>
                </div>
                <span className="text-sm font-bold text-[#0E745E]">{completion}% complete</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4">
                {journeySteps.map((step, index) => {
                  const isActive = index === currentStepIndex;
                  const isComplete = completion >= step.threshold;
                  return (
                    <div
                      key={step.label}
                      className={`rounded-xl border px-4 py-4 text-center ${
                        isActive
                          ? 'border-[#0E745E] bg-[#0E745E]/10 text-[#071A16]'
                          : isComplete
                            ? 'border-[#0E745E]/40 bg-[#0E745E]/5 text-[#0E745E]'
                            : 'border-[#E5E7EB] bg-[#FAF8F3] text-[#071A16]/60'
                      }`}
                    >
                      <p className="text-[11px] uppercase tracking-[0.2em] font-bold">Step {index + 1}</p>
                      <p className="text-sm font-semibold mt-2">{step.label}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Premium Course Access */}
            <div className={`${lightCard} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className={sectionTitle}>Premium Course Access</h2>
                  <p className="text-sm text-[#071A16]/55">Assigned and subscribed premium learning paths</p>
                </div>
                <Link to="/courses" className="text-sm font-semibold text-[#0E745E] hover:text-[#0A5948]">Browse courses</Link>
              </div>
              {premiumCourses.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {premiumCourses.map(course => (
                    <div key={`${course.sourceType}-${course.courseId}`} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[#071A16] font-semibold">{course.title}</p>
                        <p className="text-xs text-[#071A16]/55 mt-1">{course.category} • {course.accessLabel}</p>
                        <p className="text-xs text-[#071A16]/45 mt-2 line-clamp-2">{course.description}</p>
                      </div>
                      <Link
                        to={course.openPath}
                        className="px-3 py-2 rounded-lg bg-[#0E745E]/10 text-[#0E745E] hover:bg-[#0E745E] hover:text-white transition shrink-0 text-sm font-semibold"
                      >
                        Open
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-[#071A16]/55 text-sm">No premium courses are assigned to your dashboard yet.</div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* My Teacher */}
              <div className={`${lightCard} p-6`}>
                <h2 className={sectionTitle + ' mb-6'}>My Teacher</h2>
                {teacher ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-full bg-[#0E745E] flex items-center justify-center shrink-0">
                        <GraduationCap size={32} className="text-white" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xl font-bold text-[#071A16] truncate">{teacher.fullName}</h3>
                        <p className="text-sm text-[#071A16]/55 truncate">{teacher.email}</p>
                      </div>
                    </div>
                    <div className="space-y-2 pt-4 border-t border-[#E5E7EB]">
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-[#071A16]/55">Phone:</span>
                        <span className="text-[#071A16]">{teacher.phone}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-[#071A16]/55">Email:</span>
                        <span className="text-[#071A16] break-all">{teacher.email}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <GraduationCap className="mx-auto text-[#071A16]/25 mb-4" size={48} />
                    <p className="text-[#071A16]/55">No teacher assigned yet</p>
                  </div>
                )}
              </div>

              {/* Class Schedule */}
              <div className={`${lightCard} p-6`}>
                <h2 className={sectionTitle + ' mb-6'}>Class Schedule</h2>
                {student.schedule?.days?.length > 0 ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                      <Calendar className="text-[#0E745E] shrink-0" size={24} />
                      <div>
                        <p className="text-sm font-bold text-[#071A16]">
                          {student.schedule?.days?.join(', ') || 'Not scheduled'}
                        </p>
                        <p className="text-xs text-[#071A16]/55">{student.schedule?.timeSlot || 'Time not set'}</p>
                      </div>
                    </div>

                    {upcomingLiveClasses.length > 0 && (
                      <div className="space-y-3">
                        {upcomingLiveClasses.map((session) => (
                          <div key={session.id} className="p-4 bg-[#0E745E]/5 border border-[#0E745E]/20 rounded-xl">
                            <div className="flex items-start gap-3">
                              <Video className="text-[#0E745E] flex-shrink-0 mt-1" size={20} />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-[#071A16] mb-1">{session.lessonTitle}</p>
                                <p className="text-xs text-[#071A16]/60 mb-3">{new Date(session.startsAt).toLocaleString()} • {session.courseName}</p>
                                {canJoinLiveClass(session) ? (
                                  <Link
                                    to={`/class/${session.id}`}
                                    className="inline-flex px-3 py-2 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-lg text-xs font-bold"
                                  >
                                    Join Class Now
                                  </Link>
                                ) : (
                                  <span className="inline-flex px-3 py-2 bg-[#E5E7EB] text-[#071A16]/70 rounded-lg text-xs font-bold">
                                    Join opens 15 min before class
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-2 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                      {student.studentType === 'online' ? (
                        <>
                          <Globe className="text-[#0E745E]" size={20} />
                          <span className="text-sm text-[#071A16]/70">Online Classes</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="text-[#0E745E]" size={20} />
                          <span className="text-sm text-[#071A16]/70">In-Center Classes</span>
                        </>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="mx-auto text-[#071A16]/25 mb-4" size={48} />
                    <p className="text-[#071A16]/55">No schedule set yet</p>
                  </div>
                )}
              </div>
            </div>

            {/* Current Progress */}
            <div className={`${lightCard} p-6`}>
              <h2 className={sectionTitle + ' mb-6'}>Current Progress</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                  <div>
                    <p className="text-sm font-bold text-[#071A16]">Current Surah</p>
                    <p className="text-lg text-[#0E745E] font-semibold">{student.progress?.currentSurah || 'Not started yet'}</p>
                  </div>
                  <BookOpen className="text-[#0E745E]" size={32} />
                </div>

                <div className="p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                  <p className="text-sm font-bold text-[#071A16] mb-3">Memorized Surahs</p>
                  {student.progress?.memorizedSurahs?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {student.progress?.memorizedSurahs?.map((surah, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-[#0E745E]/10 text-[#0E745E] rounded-full text-xs font-bold"
                        >
                          {surah}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[#071A16]/55 text-sm">No surahs memorized yet. Keep learning!</p>
                  )}
                </div>

                <div className="p-4 bg-[#0E745E]/5 border border-[#0E745E]/20 rounded-xl">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-bold text-[#071A16]">Overall Completion</p>
                    <p className="text-sm font-bold text-[#0E745E]">{student.progress?.completionPercentage || 0}%</p>
                  </div>
                  <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                    <div
                      className="bg-[#0E745E] h-2 rounded-full transition-all"
                      style={{ width: `${student.progress?.completionPercentage || 0}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Certificates (real records) */}
            <div className={`${lightCard} p-6`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className={sectionTitle}>My Certificates</h2>
                <button
                  type="button"
                  onClick={handleIssueCertificate}
                  className="px-4 py-2 bg-[#0E745E]/10 text-[#0E745E] rounded-lg text-xs font-semibold hover:bg-[#0E745E] hover:text-white transition"
                >
                  Issue Certificate
                </button>
              </div>

              {certificates.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {certificates.map((cert) => (
                    <div key={cert.id} className="p-4 bg-[#FAF8F3] rounded-xl border border-[#E5E7EB]">
                      <p className="text-xs text-[#071A16]/55">Issued {cert.issuedAt.toLocaleDateString()}</p>
                      <p className="text-lg font-bold text-[#071A16] mt-2">{cert.courseTitle}</p>
                      <p className="text-xs text-[#071A16]/55 mt-2">{cert.achievement}</p>
                      <button
                        type="button"
                        onClick={() =>
                          downloadCertificatePdf({
                            studentName: student.fullName,
                            courseTitle: cert.courseTitle,
                            achievement: cert.achievement,
                            issueDate: cert.issuedAt.toLocaleDateString()
                          })
                        }
                        className="mt-3 w-full px-4 py-2 bg-[#0E745E]/10 text-[#0E745E] rounded-lg text-xs font-semibold hover:bg-[#0E745E] hover:text-white transition"
                      >
                        Download Certificate
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#FAF8F3] rounded-xl border border-[#E5E7EB]">
                  <p className="text-sm text-[#071A16]/55">Current goal</p>
                  <p className="text-lg font-bold text-[#071A16] mt-2">Tajweed Foundations</p>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-[#071A16]/55">
                      <span>Progress</span>
                      <span>45%</span>
                    </div>
                    <div className="w-full bg-[#E5E7EB] rounded-full h-2 mt-2">
                      <div className="bg-[#0E745E] h-2 rounded-full" style={{ width: '45%' }}></div>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-[#FAF8F3] rounded-xl border border-[#E5E7EB]">
                  <p className="text-sm text-[#071A16]/55">Upcoming certificate</p>
                  <p className="text-lg font-bold text-[#071A16] mt-2">Recitation Fluency</p>
                  <p className="text-xs text-[#071A16]/55 mt-3">Earned after completing 3 milestone assessments.</p>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCertificatePdf({
                        studentName: student.fullName,
                        courseTitle: 'Tajweed Foundations',
                        achievement: 'Completed with strong recitation accuracy',
                        issueDate: new Date().toLocaleDateString()
                      })
                    }
                    className="mt-4 w-full px-4 py-2 bg-[#0E745E]/10 text-[#0E745E] rounded-lg text-xs font-semibold hover:bg-[#0E745E] hover:text-white transition"
                  >
                    Download Sample Certificate
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;

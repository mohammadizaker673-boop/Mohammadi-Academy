import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardCheck,
  DollarSign,
  ExternalLink,
  GraduationCap,
  Megaphone,
  Plus,
  RefreshCw,
  Share2,
  Sparkles,
  UserPlus,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import {
  getAdmissionRequests,
  getAllAnnouncements,
  getAllFees,
  getDashboardStats,
  getSignupApprovalRequests,
  getStudents,
  getTeachers,
  type SignupApprovalRequest,
} from '../../services/db';
import type { Student } from '../../types/student.types';
import type { Teacher } from '../../types/teacher.types';
import type { FeeRecord } from '../../types/fee.types';
import { TRANSLATIONS } from '../../constants';
import { useLanguage } from '../../contexts/LanguageContext';
import facebookData from '../../data/facebookPosts.json';
import academyData from '../../data/academyPosts.json';
import { adminKpis, admissionsQueue, contentSync } from '../../data/dashboardMock';

const GOLD = '#C9A26B';
const SKY = '#38BDF8';
const EMERALD = '#34D399';

interface AdmissionItem {
  id: string;
  fullName: string;
  email: string;
  courseInterest: string;
  status: string;
  createdAt: string;
}

interface MonthBucket {
  key: string;
  label: string;
}

function lastMonths(n: number): MonthBucket[] {
  const out: MonthBucket[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: d.toLocaleString('en', { month: 'short' }),
    });
  }
  return out;
}

function monthKeyOf(dateStr?: string | null): string | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function formatMoney(n: number): string {
  return `$${Math.round(n).toLocaleString('en-US')}`;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const cardClass =
  'bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl';
const sectionTitleClass = 'text-lg font-black text-white flex items-center gap-2';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const t = TRANSLATIONS[language]?.dashboard?.admin || TRANSLATIONS['en'].dashboard?.admin;

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [totals, setTotals] = useState({
    totalStudents: 0,
    activeStudents: 0,
    totalTeachers: 0,
    activeTeachers: 0,
    onlineStudents: 0,
    offlineStudents: 0,
  });
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [signups, setSignups] = useState<SignupApprovalRequest[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionItem[]>([]);
  const [announcementCount, setAnnouncementCount] = useState(0);

  // Sample executive data (Firestore is disabled — new widgets run on mock data)
  const [mockQueue, setMockQueue] = useState(admissionsQueue);
  const [toast, setToast] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    document.documentElement.dir = TRANSLATIONS[language]?.dir || 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      const results = await Promise.allSettled([
        getDashboardStats(),
        getStudents(),
        getTeachers(),
        getAllFees(),
        getSignupApprovalRequests(),
        getAdmissionRequests(),
        getAllAnnouncements(),
      ]);
      if (cancelled) return;
      const [statsRes, studentsRes, teachersRes, feesRes, signupsRes, admissionsRes, announcementsRes] = results;
      if (results.some(r => r.status === 'rejected')) setLoadError(true);
      if (statsRes.status === 'fulfilled') setTotals(statsRes.value);
      if (studentsRes.status === 'fulfilled') setStudents(studentsRes.value);
      if (teachersRes.status === 'fulfilled') setTeachers(teachersRes.value);
      if (feesRes.status === 'fulfilled') setFees(feesRes.value);
      if (signupsRes.status === 'fulfilled') setSignups(signupsRes.value);
      if (admissionsRes.status === 'fulfilled') setAdmissions(admissionsRes.value);
      if (announcementsRes.status === 'fulfilled') setAnnouncementCount(announcementsRes.value.length);
      setLoading(false);
    };
    load().catch(() => {
      if (!cancelled) {
        setLoadError(true);
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const months = useMemo(() => lastMonths(6), []);

  const enrolmentSeries = useMemo(
    () =>
      months.map(m => ({
        month: m.label,
        students: students.filter(s => monthKeyOf(s.createdAt) === m.key).length,
      })),
    [months, students]
  );

  const feesSeries = useMemo(
    () =>
      months.map(m => {
        const inMonth = fees.filter(f => (f.month || monthKeyOf(f.createdAt)) === m.key);
        const collected = inMonth.reduce((sum, f) => sum + (f.amountPaid || 0), 0);
        const billed = inMonth.reduce((sum, f) => sum + (f.amount || 0), 0);
        return { month: m.label, collected, outstanding: Math.max(0, billed - collected) };
      }),
    [months, fees]
  );

  const collectedTotal = useMemo(() => fees.reduce((s, f) => s + (f.amountPaid || 0), 0), [fees]);
  const billedTotal = useMemo(() => fees.reduce((s, f) => s + (f.amount || 0), 0), [fees]);
  const outstandingTotal = Math.max(0, billedTotal - collectedTotal);
  const collectionRate = billedTotal > 0 ? Math.round((collectedTotal / billedTotal) * 100) : 0;

  const pendingSignups = useMemo(() => signups.filter(s => s.status === 'pending'), [signups]);
  const pendingAdmissions = useMemo(
    () =>
      admissions.filter(
        a => a.status === 'pending' && !(a.courseInterest || '').toLowerCase().startsWith('signup:')
      ),
    [admissions]
  );
  const pendingCount = pendingSignups.length + pendingAdmissions.length;

  const recentStudents = useMemo(
    () =>
      [...students]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5),
    [students]
  );

  const attentionItems = useMemo(() => {
    const items: { id: string; name: string; detail: string; date: string; to: string }[] = [
      ...pendingSignups.map(s => ({
        id: s.id,
        name: s.fullName,
        detail: `Signup approval · ${s.role}`,
        date: s.createdAt,
        to: '/admin/signups',
      })),
      ...pendingAdmissions.map(a => ({
        id: a.id,
        name: a.fullName,
        detail: `Admission · ${a.courseInterest || 'General'}`,
        date: a.createdAt,
        to: '/admin/admissions',
      })),
    ];
    return items
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [pendingSignups, pendingAdmissions]);

  const quranPosts: any[] = ((facebookData as any).posts ?? []) as any[];
  const academyPosts: any[] = ((academyData as any).posts ?? []) as any[];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const kpis = [
    {
      label: t?.totalStudents || 'Total Students',
      value: totals.totalStudents,
      sub: `${totals.activeStudents} active · ${totals.onlineStudents} online`,
      icon: Users,
      accent: GOLD,
    },
    {
      label: t?.totalTeachers || 'Total Teachers',
      value: totals.totalTeachers,
      sub: `${totals.activeTeachers} active`,
      icon: GraduationCap,
      accent: SKY,
    },
    {
      label: 'Fees Collected',
      value: formatMoney(collectedTotal),
      sub: `${formatMoney(outstandingTotal)} outstanding`,
      icon: Wallet,
      accent: EMERALD,
    },
    {
      label: 'Needs Attention',
      value: pendingCount,
      sub: `${pendingSignups.length} signups · ${pendingAdmissions.length} admissions`,
      icon: ClipboardCheck,
      accent: pendingCount > 0 ? '#F87171' : EMERALD,
    },
  ];

  const quickActions = [
    { label: 'Add Student', icon: UserPlus, to: '/admin/students/add' },
    { label: 'Add Teacher', icon: GraduationCap, to: '/admin/teachers/add' },
    { label: 'Fee Records', icon: Wallet, to: '/admin/fees' },
    { label: 'Announcements', icon: Megaphone, to: '/admin/announcements' },
    { label: 'Post Manager', icon: Share2, to: '/admin/cms/posts' },
    { label: 'Analytics', icon: BarChart3, to: '/admin/analytics' },
    { label: 'Courses', icon: BookOpen, to: '/admin/courses/list' },
    { label: 'AI Center', icon: Sparkles, to: '/admin/ai' },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-10 w-72 rounded-xl bg-white/10 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-80 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
          <div className="h-80 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-black text-white">
            {greeting}, Zaker
          </h1>
          <p className="text-slate-400 mt-1 flex items-center gap-2 text-sm">
            <CalendarDays size={16} className="text-amber-400" />
            {today} · {t?.welcome || 'Welcome to Mohammadi Academy Management'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/admin/students/add')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-white text-sm font-bold hover:from-primary-400 hover:to-accent-400 transition-all"
          >
            <Plus size={16} /> Add Student
          </button>
          <button
            onClick={() => navigate('/admin/cms/posts')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white text-sm font-bold hover:bg-white/15 transition-all"
          >
            <Megaphone size={16} /> Post Manager
          </button>
          <a
            href="https://mohammadiacademy.org"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white text-sm font-bold hover:bg-white/15 transition-all"
          >
            <ExternalLink size={16} /> View Website
          </a>
        </div>
      </div>

      {loadError && (
        <div className="flex items-start gap-3 bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4">
          <AlertCircle className="text-orange-400 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-sm text-orange-200">
            Some live data could not be loaded right now — the numbers below show what is
            available. If everything reads zero, the database tables may still need the
            setup file run in Supabase.
          </p>
        </div>
      )}

      {toast && (
        <div className="flex items-start gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4">
          <Check className="text-emerald-400 flex-shrink-0 mt-0.5" size={20} />
          <p className="text-sm text-emerald-100">{toast}</p>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map(card => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`${cardClass} p-6 relative overflow-hidden group hover:border-white/20 transition-colors`}>
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ background: `linear-gradient(90deg, ${card.accent}, transparent)` }}
              />
              <div className="flex items-start justify-between mb-4">
                <div
                  className="p-3 rounded-xl"
                  style={{ backgroundColor: `${card.accent}22`, color: card.accent }}
                >
                  <Icon size={24} />
                </div>
              </div>
              <p className="text-3xl font-black text-white leading-none">{card.value}</p>
              <p className="text-sm font-bold text-slate-300 mt-2">{card.label}</p>
              <p className="text-xs text-slate-500 mt-1">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Executive KPIs — sample metrics (demo data) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-white">Executive Overview</h2>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Sample metrics · demo data
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[
            { label: 'Monthly Recurring Revenue', value: formatMoney(adminKpis.mrr), sub: 'Growth $25/mo plans', icon: DollarSign, accent: '#0E745E' },
            { label: 'Trial-to-Paid Conversion', value: `${adminKpis.conversionPct}%`, sub: 'Last 30 days', icon: BarChart3, accent: '#C89B3C' },
            { label: 'Trial Bookings This Week', value: adminKpis.trialBookingsWeek, sub: 'Free trial signups', icon: CalendarDays, accent: '#0E745E' },
            { label: 'Active Teachers', value: adminKpis.activeTeachers, sub: 'Ijazah-verified', icon: GraduationCap, accent: '#C89B3C' },
            { label: 'Active Enrolled Students', value: adminKpis.activeStudents, sub: 'Across all courses', icon: Users, accent: '#0E745E' },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-5">
                <div
                  className="inline-flex p-2.5 rounded-xl mb-3"
                  style={{ backgroundColor: `${card.accent}1A`, color: card.accent }}
                >
                  <Icon size={20} />
                </div>
                <p className="font-display text-2xl font-bold text-[#071A16] leading-none">{card.value}</p>
                <p className="text-xs font-bold text-[#071A16]/70 mt-2">{card.label}</p>
                <p className="text-[11px] text-[#071A16]/45 mt-0.5">{card.sub}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Enrolments + student mix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`${cardClass} p-6 lg:col-span-2`}>
          <div className="flex items-center justify-between mb-1">
            <h2 className={sectionTitleClass}>
              <Users size={20} className="text-amber-400" /> New Enrolments
            </h2>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Last 6 months</span>
          </div>
          <p className="text-xs text-slate-500 mb-4">Students who joined each month, from real enrolment dates.</p>
          {enrolmentSeries.every(p => p.students === 0) ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <Users size={32} className="text-slate-600 mb-3" />
              <p className="text-sm font-bold text-slate-400">No enrolments in the last 6 months</p>
              <p className="text-xs text-slate-500 mt-1">The chart fills in automatically once students are added.</p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={enrolmentSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="enrolFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={GOLD} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={GOLD} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0C0D30', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12 }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="students" stroke={GOLD} strokeWidth={2.5} fill="url(#enrolFill)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`${cardClass} p-6`}>
          <h2 className={sectionTitleClass}>
            <GraduationCap size={20} className="text-amber-400" /> Student Mix
          </h2>
          <p className="text-xs text-slate-500 mb-4">Online vs in-center students.</p>
          {totals.totalStudents === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <GraduationCap size={32} className="text-slate-600 mb-3" />
              <p className="text-sm font-bold text-slate-400">No students yet</p>
              <p className="text-xs text-slate-500 mt-1">Add your first student to see the mix.</p>
            </div>
          ) : (
            <div className="h-64 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Online', value: totals.onlineStudents },
                      { name: 'In-center', value: totals.offlineStudents },
                    ]}
                    dataKey="value"
                    innerRadius={62}
                    outerRadius={88}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    <Cell fill={GOLD} />
                    <Cell fill={SKY} />
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0C0D30', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12 }}
                    labelStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-black text-white">{totals.totalStudents}</span>
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">students</span>
              </div>
            </div>
          )}
          <div className="flex items-center justify-center gap-6 mt-2 text-sm">
            <span className="flex items-center gap-2 text-slate-300">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: GOLD }} /> Online · {totals.onlineStudents}
            </span>
            <span className="flex items-center gap-2 text-slate-300">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: SKY }} /> In-center · {totals.offlineStudents}
            </span>
          </div>
        </div>
      </div>

      {/* Fees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`${cardClass} p-6 lg:col-span-2`}>
          <div className="flex items-center justify-between mb-1">
            <h2 className={sectionTitleClass}>
              <Wallet size={20} className="text-amber-400" /> Fees — Collected vs Outstanding
            </h2>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Last 6 months</span>
          </div>
          <p className="text-xs text-slate-500 mb-4">Monthly fee records from the fees table.</p>
          {feesSeries.every(p => p.collected === 0 && p.outstanding === 0) ? (
            <div className="h-64 flex flex-col items-center justify-center text-center">
              <Wallet size={32} className="text-slate-600 mb-3" />
              <p className="text-sm font-bold text-slate-400">No fee records in the last 6 months</p>
              <p className="text-xs text-slate-500 mt-1">Fee records added in Fee Management will appear here.</p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={feesSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#94A3B8', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0C0D30', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 12 }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value: any) => formatMoney(Number(value))}
                  />
                  <Legend wrapperStyle={{ color: '#CBD5E1', fontSize: 12 }} />
                  <Bar dataKey="collected" name="Collected" fill={EMERALD} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="outstanding" name="Outstanding" fill="#F87171" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className={`${cardClass} p-6`}>
          <h2 className={sectionTitleClass}>
            <DollarSign size={20} className="text-amber-400" /> Collection Summary
          </h2>
          <p className="text-xs text-slate-500 mb-5">All fee records to date.</p>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Collected</span>
                <span className="font-black text-white">{formatMoney(collectedTotal)}</span>
              </div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Outstanding</span>
                <span className="font-black text-white">{formatMoney(outstandingTotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Total billed</span>
                <span className="font-black text-white">{formatMoney(billedTotal)}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs font-bold mb-2">
                <span className="text-slate-400 uppercase tracking-wider">Collection rate</span>
                <span className="text-white">{collectionRate}%</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${collectionRate}%`, background: `linear-gradient(90deg, ${GOLD}, ${EMERALD})` }}
                />
              </div>
            </div>
            <button
              onClick={() => navigate('/admin/fees')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white/10 border border-white/15 text-white text-sm font-bold hover:bg-white/15 transition-all"
            >
              Open Fee Records <ArrowRight size={16} />
            </button>
            <p className="text-xs text-slate-500 leading-relaxed">
              {announcementCount} announcement{announcementCount === 1 ? '' : 's'} published · {teachers.length} teacher{teachers.length === 1 ? '' : 's'} on record.
            </p>
          </div>
        </div>
      </div>

      {/* Recent students + needs attention */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${cardClass} p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={sectionTitleClass}>
              <Users size={20} className="text-amber-400" /> Recent Students
            </h2>
            <button
              onClick={() => navigate('/admin/students')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              View all <ArrowRight size={14} />
            </button>
          </div>
          {recentStudents.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <Users size={32} className="text-slate-600 mb-3" />
              <p className="text-sm font-bold text-slate-400">No students yet</p>
              <p className="text-xs text-slate-500 mt-1">New registrations will show up here first.</p>
              <button
                onClick={() => navigate('/admin/students/add')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-primary-500 to-accent-500 text-white text-sm font-bold"
              >
                <Plus size={16} /> Add your first student
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentStudents.map(s => (
                <div key={s.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-400 flex items-center justify-center text-white font-black text-sm shrink-0">
                    {(s.fullName || '?').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{s.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{s.email}</p>
                  </div>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      s.studentType === 'online'
                        ? 'bg-amber-500/15 text-amber-300'
                        : 'bg-sky-500/15 text-sky-300'
                    }`}
                  >
                    {s.studentType === 'online' ? 'Online' : 'In-center'}
                  </span>
                  <span className="text-xs text-slate-500 shrink-0 hidden sm:block">{formatDate(s.createdAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${cardClass} p-6`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={sectionTitleClass}>
              <ClipboardCheck size={20} className="text-amber-400" /> Needs Attention
            </h2>
            <button
              onClick={() => navigate('/admin/signups')}
              className="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              Review all <ArrowRight size={14} />
            </button>
          </div>
          {attentionItems.length === 0 ? (
            <div className="py-10 flex flex-col items-center justify-center text-center">
              <ClipboardCheck size={32} className="text-emerald-400 mb-3" />
              <p className="text-sm font-bold text-slate-400">All caught up</p>
              <p className="text-xs text-slate-500 mt-1">No pending signups or admission requests.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {attentionItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => navigate(item.to)}
                  className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-full bg-orange-500/15 text-orange-300 flex items-center justify-center shrink-0">
                    <AlertCircle size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{item.name}</p>
                    <p className="text-xs text-slate-500 truncate">{item.detail}</p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0">{formatDate(item.date)}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admissions queue + content sync — sample data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-6 text-[#071A16]">
          <div className="flex items-center justify-between mb-1">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <UserPlus size={20} className="text-[#C89B3C]" /> Admissions &amp; Teacher Verification
            </h2>
            <span className="text-xs font-bold text-[#071A16]/50">{mockQueue.length} pending</span>
          </div>
          <p className="text-xs text-[#071A16]/55 mb-4">
            Sample applicants — approve / decline updates this session only.
          </p>
          {mockQueue.length === 0 ? (
            <div className="py-8 flex flex-col items-center justify-center text-center">
              <Check size={28} className="text-[#0E745E] mb-2" />
              <p className="text-sm font-bold text-[#071A16]/70">Queue clear</p>
              <p className="text-xs text-[#071A16]/50 mt-1">No pending sample applications.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {mockQueue.map((applicant) => (
                <div key={applicant.id} className="flex flex-col sm:flex-row sm:items-center gap-3 bg-white border border-[#E5E7EB] rounded-xl p-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold truncate">{applicant.name}</p>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        applicant.role === 'Teacher'
                          ? 'bg-[#C89B3C]/15 text-[#8a6d1f]'
                          : 'bg-[#0E745E]/10 text-[#0E745E]'
                      }`}>
                        {applicant.role}
                      </span>
                    </div>
                    <p className="text-xs text-[#071A16]/55 mt-1">
                      {applicant.course} · Applied {applicant.appliedOn}
                    </p>
                    <p className="text-xs text-[#071A16]/60 mt-1">{applicant.note}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setMockQueue(prev => prev.filter(a => a.id !== applicant.id));
                        setToast(`Approved ${applicant.name} (${applicant.role}) — sample action, no backend record.`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#0E745E] text-white text-xs font-bold hover:bg-[#0A5948] transition-colors"
                    >
                      <Check size={14} /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMockQueue(prev => prev.filter(a => a.id !== applicant.id));
                        setToast(`Declined ${applicant.name} (${applicant.role}) — sample action, no backend record.`);
                      }}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors"
                    >
                      <X size={14} /> Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-2xl p-6 text-[#071A16]">
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Video size={20} className="text-[#C89B3C]" /> Content &amp; Video Sync
          </h2>
          <p className="text-xs text-[#071A16]/55 mt-1 mb-5">
            Sample counts — last synced {contentSync.lastSynced}. The real sync scripts are untouched.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 text-center">
              <p className="font-display text-3xl font-bold text-[#0E745E]">{contentSync.courses}</p>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50 mt-1">Courses</p>
            </div>
            <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 text-center">
              <p className="font-display text-3xl font-bold text-[#C89B3C]">{contentSync.storeArticles}</p>
              <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50 mt-1">Store articles</p>
            </div>
          </div>
          <div className="mt-4 rounded-xl bg-white border border-[#E5E7EB] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50">Latest video</p>
            <p className="text-sm font-semibold text-[#071A16] mt-1">{contentSync.latestVideo}</p>
          </div>
          <button
            type="button"
            disabled={syncing}
            onClick={() => {
              setSyncing(true);
              setTimeout(() => {
                setSyncing(false);
                setToast('Sync requested — latest videos will be pulled from Facebook (sample).');
              }, 1200);
            }}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0E745E] text-white text-sm font-bold hover:bg-[#0A5948] transition-colors disabled:opacity-60"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} />
            {syncing ? 'Syncing…' : 'Sync latest videos'}
          </button>
        </div>
      </div>

      {/* Content & reach */}
      <div className={`${cardClass} p-6`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className={sectionTitleClass}>
            <Video size={20} className="text-amber-400" /> Content & Reach
          </h2>
          <button
            onClick={() => navigate('/admin/cms/posts')}
            className="text-xs font-bold text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
          >
            Open Post Manager <ArrowRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { data: facebookData as any, posts: quranPosts },
            { data: academyData as any, posts: academyPosts },
          ].map(page => {
            const latest = page.posts[0];
            return (
              <a
                key={page.data.page_id}
                href={page.data.page_url}
                target="_blank"
                rel="noreferrer"
                className="block p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm font-black text-white">{page.data.page_name}</p>
                  <span className="text-xs font-bold text-amber-400 inline-flex items-center gap-1">
                    {page.posts.length} posts <ExternalLink size={12} />
                  </span>
                </div>
                {latest ? (
                  <>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      Latest: {latest.title || latest.caption || 'Untitled post'}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-2">
                      Synced {formatDate(page.data.synced_at)}
                    </p>
                  </>
                ) : (
                  <p className="text-xs text-slate-500">No posts synced yet.</p>
                )}
              </a>
            );
          })}
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-black text-white mb-3">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map(action => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => navigate(action.to)}
                className={`${cardClass} p-4 flex flex-col items-start gap-3 hover:border-amber-400/40 transition-colors text-left`}
              >
                <span className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
                  <Icon size={20} />
                </span>
                <span className="text-sm font-bold text-white">{action.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

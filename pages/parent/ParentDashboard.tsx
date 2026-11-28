import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Download,
  GraduationCap,
  MessageSquare,
  Plus,
  Shield,
  UserPlus,
} from 'lucide-react';
import LogoLink from '../../components/LogoLink';
import LanguageSelector from '../../components/LanguageSelector';
import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { downloadProgressReportPdf } from '../../utils/certificatePdf';
import { AttendanceRecord } from '../../types/attendance.types';
import { billing, children, whatsappSupport, type ChildMock } from '../../data/dashboardMock';

type StudentProfile = {
  id: string;
  fullName: string;
  email: string;
  currentCourse: string;
  level: string;
  progress?: {
    completionPercentage?: number;
    memorizedSurahs?: string[];
  };
  parentEmail?: string;
};

const lightCard =
  'bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(7,26,22,0.06)]';
const sectionTitle = 'font-display text-xl font-bold text-[#071A16]';

const statusStyles: Record<string, string> = {
  present: 'bg-[#0E745E] text-white',
  excused: 'bg-[#C89B3C] text-white',
  missed: 'bg-red-400 text-white',
  upcoming: 'bg-[#E5E7EB] text-[#071A16]/40',
};

const ParentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [lookupEmail, setLookupEmail] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Sample multi-child data (Firestore is disabled — dashboards run on mock data)
  const [selectedChildId, setSelectedChildId] = useState(children[0].id);
  const [toast, setToast] = useState<string | null>(null);

  const selectedChild: ChildMock = children.find(c => c.id === selectedChildId) || children[0];

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (user?.email) {
      loadStudentsByParentEmail(user.email);
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadStudentsByParentEmail = async (email: string) => {
    try {
      setLoading(true);
      setStatusMessage('');
      const studentQuery = query(collection(db, 'students'), where('parentEmail', '==', email));
      const studentSnap = await getDocs(studentQuery);
      if (studentSnap.empty) {
        setStudents([]);
        setSelectedStudentId('');
        setStatusMessage('No student linked to this parent email yet.');
        setAttendance([]);
        return;
      }

      const studentList = studentSnap.docs.map(docSnap => ({
        id: docSnap.id,
        ...docSnap.data()
      })) as StudentProfile[];
      setStudents(studentList);
      const firstId = studentList[0]?.id || '';
      setSelectedStudentId(firstId);
      if (firstId) {
        await loadAttendance(firstId);
      }
    } catch (error) {
      console.error('Failed to load parent data:', error);
      setStatusMessage('Unable to load parent data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedStudentId) {
      loadAttendance(selectedStudentId);
    }
  }, [selectedStudentId]);

  const loadAttendance = async (studentId: string) => {
    const attendanceQuery = query(
      collection(db, 'attendance'),
      where('studentId', '==', studentId),
      orderBy('date', 'desc')
    );
    const attendanceSnap = await getDocs(attendanceQuery);
    const records = attendanceSnap.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() } as AttendanceRecord));
    setAttendance(records.slice(0, 8));
  };

  const att = selectedChild.attendance;
  const attendedDays = att.present + att.excused + att.missed;
  const attendanceRate = attendedDays > 0 ? Math.round((att.present / attendedDays) * 100) : 0;
  const monthName = new Date().toLocaleString('en', { month: 'long', year: 'numeric' });

  const selectedStudent = students.find(item => item.id === selectedStudentId) || null;
  const reportNotes = selectedChild.feedback.map(f => f.note).slice(0, 3);
  const reportSummary = `Completion: ${selectedChild.surahsMemorized} Surahs memorized. Current course: ${selectedChild.course}. Level: ${selectedChild.level}. Attendance this month: ${attendanceRate}%.`;

  const handleDownloadReport = () => {
    downloadProgressReportPdf({
      studentName: selectedChild.name,
      attendanceRate: `${attendanceRate}%`,
      progressSummary: reportSummary,
      notes: reportNotes.length > 0 ? reportNotes : ['Teacher notes will appear here once added.'],
      issueDate: new Date().toLocaleDateString(),
    });
    setToast(`Monthly report for ${selectedChild.name} downloaded (sample).`);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F3] text-[#071A16]">
      <header className="bg-[#071A16] sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <LogoLink showText={false} compact />
          <div className="flex items-center gap-4">
            <LanguageSelector />
            <Link to="/" className="text-white/70 hover:text-white text-sm">Home</Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6 sm:space-y-8">
        {toast && (
          <div className="rounded-xl bg-[#071A16] text-white px-4 py-3 text-sm font-semibold shadow-lg flex items-center gap-2">
            <CheckCircle2 size={18} className="text-[#E5B85B] shrink-0" /> {toast}
          </div>
        )}

        {/* (a) Multi-Child Switcher */}
        <div className={`${lightCard} p-5`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="eyebrow text-[#0E745E]">Parent Dashboard</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#071A16] mt-1">
                Student Progress Overview
              </h1>
              <p className="text-sm text-[#071A16]/55 mt-1">
                Track attendance, teacher feedback, monthly reports, and character development.
              </p>
            </div>
            <Link
              to="/register"
              className="btn-gold inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <UserPlus size={16} /> Enroll Another Child
            </Link>
          </div>
          <div className="flex flex-wrap gap-2 mt-5">
            {children.map((child) => (
              <button
                key={child.id}
                type="button"
                onClick={() => setSelectedChildId(child.id)}
                className={`px-4 py-2.5 rounded-full text-sm font-bold transition-colors ${
                  selectedChildId === child.id
                    ? 'bg-[#0E745E] text-white'
                    : 'bg-[#FAF8F3] border border-[#E5E7EB] text-[#071A16]/70 hover:border-[#0E745E]/50'
                }`}
              >
                {child.name} · {child.level}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setToast('To add a child, go to your account page and link a new student profile.')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm font-bold border border-dashed border-[#C89B3C] text-[#C89B3C] hover:bg-[#C89B3C]/5 transition-colors"
            >
              <Plus size={16} /> Add Child
            </button>
          </div>
          <p className="text-xs text-[#071A16]/45 mt-3">Sample children — switch to update every metric below.</p>
        </div>

        {/* Linked student lookup (existing logic, restyled) */}
        <div className={`${lightCard} p-5`}>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#071A16]">Linked Student</h2>
              <p className="text-sm text-[#071A16]/55">We match by parent email or manual lookup.</p>
              {statusMessage && <p className="text-xs text-amber-600 mt-2">{statusMessage}</p>}
            </div>
            <form
              className="flex flex-col sm:flex-row gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (lookupEmail.trim()) {
                  loadStudentsByParentEmail(lookupEmail.trim());
                }
              }}
            >
              <input
                type="email"
                value={lookupEmail}
                onChange={(event) => setLookupEmail(event.target.value)}
                placeholder="Enter parent email"
                className="px-4 py-2 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl text-[#071A16] text-sm focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
              />
              <button className="px-4 py-2 bg-[#0E745E]/10 text-[#0E745E] rounded-xl text-sm font-semibold hover:bg-[#0E745E] hover:text-white transition">
                Link Student
              </button>
            </form>
          </div>
          {students.length > 0 && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mt-4 pt-4 border-t border-[#E5E7EB]">
              <p className="text-sm text-[#071A16]">
                <span className="text-xs uppercase tracking-[0.2em] text-[#071A16]/45 block">Linked Students</span>
                {selectedStudent ? selectedStudent.fullName : 'No student selected'}
              </p>
              <select
                value={selectedStudentId}
                onChange={(event) => setSelectedStudentId(event.target.value)}
                className="px-4 py-2 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl text-[#071A16] text-sm"
              >
                <option value="">Select student</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>{student.fullName}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Stat cards — driven by the selected sample child */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {[
            { label: 'Attendance Rate', value: `${attendanceRate}%`, icon: Calendar },
            { label: 'Current Level', value: selectedChild.level, icon: GraduationCap },
            { label: 'Memorization', value: `${selectedChild.surahsMemorized} Surahs`, icon: CheckCircle },
            { label: 'Behavior & Akhlaq', value: 'Excellent', icon: Shield },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className={`${lightCard} p-5`}>
                <div className="w-10 h-10 rounded-xl bg-[#0E745E]/10 flex items-center justify-center mb-4">
                  <Icon className="text-[#0E745E]" size={20} />
                </div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#071A16]/50">{card.label}</p>
                <p className="text-2xl font-bold text-[#071A16] mt-2">{card.value}</p>
              </div>
            );
          })}
        </div>

        {/* (b) Live Attendance & Punctuality Grid */}
        <div className={`${lightCard} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <h2 className={sectionTitle}>Live Attendance &amp; Punctuality — {selectedChild.name}</h2>
            <span className="text-xs font-bold text-[#071A16]/50 uppercase tracking-wider">{monthName}</span>
          </div>
          <p className="text-sm text-[#071A16]/55 mb-5">
            {att.present} present · {att.excused} excused · {att.missed} missed · {att.totalHours} total hours this month
          </p>
          {loading ? (
            <p className="text-[#071A16]/55 text-sm">Loading attendance...</p>
          ) : (
            <>
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2 max-w-xl">
                {att.monthGrid.map((d) => (
                  <div
                    key={d.day}
                    title={`Day ${d.day}: ${d.status}`}
                    className={`aspect-square rounded-lg flex items-center justify-center text-xs sm:text-sm font-bold ${statusStyles[d.status]}`}
                  >
                    {d.day}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-4 mt-4 text-xs font-semibold text-[#071A16]/60">
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#0E745E]" /> Present</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#C89B3C]" /> Excused</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-red-400" /> Missed</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-[#E5E7EB]" /> Upcoming</span>
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* (c) Teacher Weekly Feedback Feed */}
          <div className={`lg:col-span-2 ${lightCard} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className={sectionTitle}>Teacher Weekly Feedback — {selectedChild.name}</h2>
              <a
                href={whatsappSupport}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E745E] text-white text-xs font-bold hover:bg-[#0A5948] transition-colors"
              >
                <MessageSquare size={14} /> Message Teacher / WhatsApp Support
              </a>
            </div>
            <div className="space-y-4">
              {selectedChild.feedback.map((note) => (
                <div key={note.id} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-[#071A16]">{note.teacher}</p>
                    <span className="inline-flex items-center gap-1 text-xs text-[#071A16]/50">
                      <Clock size={12} /> {note.date}
                    </span>
                  </div>
                  <p className="text-sm text-[#071A16]/70 mt-2">{note.note}</p>
                </div>
              ))}
            </div>
          </div>

          {/* (d) Memorization Milestones & Report Card */}
          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Milestones &amp; Report Card</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">
              {selectedChild.name} · {selectedChild.course} · {selectedChild.streakDays}-day streak
            </p>
            <div className="mt-5 space-y-4">
              {selectedChild.milestones.map((m) => (
                <div key={m.id} className="flex items-start gap-3">
                  <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    m.done ? 'bg-[#0E745E] text-white' : 'bg-[#E5E7EB] text-[#071A16]/50'
                  }`}>
                    {m.done ? <CheckCircle2 size={14} /> : <Clock size={14} />}
                  </span>
                  <div className="min-w-0">
                    <p className={`text-sm font-semibold ${m.done ? 'text-[#071A16]' : 'text-[#071A16]/60'}`}>{m.title}</p>
                    <p className="text-xs text-[#071A16]/50">{m.date}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-4">
              <p className="text-xs text-[#071A16]/55">Current focus</p>
              <p className="font-bold text-[#071A16] mt-1">{selectedChild.currentSurah}</p>
              <p className="text-xs text-[#071A16]/55 mt-1">Next goal: complete the current surah with perfect Qalqalah.</p>
              <p className="text-xs text-[#071A16]/55 mt-2">Teacher rating: 4.8/5</p>
            </div>
            <button
              type="button"
              onClick={handleDownloadReport}
              className="btn-emerald w-full justify-center mt-5"
            >
              <Download size={16} /> Download Monthly PDF Progress Report
            </button>
          </div>
        </div>

        {/* (e) Billing & Plan Control */}
        <div className={`${lightCard} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <h2 className={sectionTitle}>Billing &amp; Plan Control</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0E745E]/10 text-[#0E745E] px-3 py-1 text-xs font-bold">
              <CreditCard size={13} /> Active subscription
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl bg-[#071A16] text-white p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">Current plan</p>
              <p className="font-display text-3xl font-bold mt-2">{billing.plan}</p>
              <p className="text-sm text-white/70 mt-1">${billing.monthly} / month</p>
              <p className="text-xs text-white/50 mt-3">Next billing: {billing.nextBilling}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm font-bold text-[#071A16] mb-3">Invoice history</p>
              <div className="space-y-2">
                {billing.invoices.map((inv) => (
                  <div key={inv.id} className="flex items-center justify-between rounded-xl border border-[#E5E7EB] px-4 py-3 text-sm">
                    <span className="text-[#071A16]/70">{inv.date} · {inv.id}</span>
                    <span className="font-bold text-[#071A16]">${inv.amount}</span>
                    <span className="text-xs font-bold text-[#0E745E] bg-[#0E745E]/10 px-2.5 py-1 rounded-full">{inv.status}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setToast('Schedule-change request sent — the admin team will confirm your new class time.')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#0E745E]/40 text-[#0E745E] text-sm font-bold hover:bg-[#0E745E]/5 transition-colors"
              >
                <Calendar size={16} /> Request schedule change
              </button>
            </div>
          </div>
        </div>

        {/* Behavior & Akhlaq (existing content, restyled) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${lightCard} p-6`}>
            <div className="flex items-center gap-3 mb-4">
              <Award className="text-[#C89B3C]" size={20} />
              <h2 className={sectionTitle}>Behavior &amp; Akhlaq</h2>
            </div>
            <div className="space-y-3 text-[#071A16]/70 text-sm">
              <p>Respectful in class, consistent attendance.</p>
              <p>Shows patience during recitation corrections.</p>
              <p>Encouraged to practice daily adab and duas.</p>
            </div>
            <div className="mt-5 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-4">
              <p className="text-xs text-[#071A16]/55">Next review in 2 weeks</p>
              <p className="text-[#071A16] font-semibold mt-1">Overall: Excellent</p>
            </div>
          </div>

          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Recent Attendance Records</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">Linked-student records from the academy system.</p>
            {attendance.length === 0 ? (
              <p className="text-[#071A16]/55 text-sm mt-4">No attendance records yet for the linked student.</p>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-4">
                {attendance.map((item) => (
                  <div key={item.id} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-3">
                    <p className="text-xs text-[#071A16]/55">{item.date}</p>
                    <p className="text-sm font-semibold text-[#071A16] mt-1 capitalize">{item.status}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default ParentDashboard;

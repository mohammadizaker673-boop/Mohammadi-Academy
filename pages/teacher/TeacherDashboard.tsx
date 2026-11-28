import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getTeacherByUserId, getStudentById } from '../../services/db';
import { TRANSLATIONS } from '../../constants';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ClipboardPen,
  DollarSign,
  Globe,
  TrendingUp,
  Users,
  Video,
  Wallet,
  X,
} from 'lucide-react';
import { AccessiblePremiumCourseCard } from '../../types/course-access.types';
import { listAccessiblePremiumCoursesForUser } from '../../services/courseAccessService';
import { canJoinLiveClass, listTeacherLiveClassSessions, type LiveClassSession } from '../../services/liveClassService';
import { availability, roster, teacherQueue } from '../../data/dashboardMock';

interface TeacherData {
  id: string;
  fullName: string;
  email: string;
  maxStudents: number;
  currentStudents: number;
  assignedStudentIds: string[];
}

interface StudentData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  currentCourse: string;
  level: string;
  studentType: string;
}

interface LessonLog {
  id: string;
  classId: string;
  student: string;
  attendance: string;
  surahRange: string;
  tajweedRating: number;
  revisionStatus: string;
  homework: string;
  parentNote: string;
  loggedAt: string;
}

const lightCard =
  'bg-white border border-[#E5E7EB] rounded-2xl shadow-[0_1px_3px_rgba(7,26,22,0.06)]';
const sectionTitle = 'font-display text-xl sm:text-2xl font-bold text-[#071A16]';

const TeacherDashboard: React.FC = () => {
  const { user } = useAuth();
  const { language } = useLanguage();
  const t = TRANSLATIONS[language]?.dashboard?.teacher || TRANSLATIONS['en'].dashboard?.teacher;
  const [teacher, setTeacher] = useState<TeacherData | null>(null);
  const [students, setStudents] = useState<StudentData[]>([]);
  const [premiumCourses, setPremiumCourses] = useState<AccessiblePremiumCourseCard[]>([]);
  const [teacherSessions, setTeacherSessions] = useState<LiveClassSession[]>([]);
  const [loading, setLoading] = useState(false);

  // Lesson logger (in-memory mock state — no backend)
  const [loggerOpen, setLoggerOpen] = useState(false);
  const [loggerClassId, setLoggerClassId] = useState<string | null>(null);
  const [logs, setLogs] = useState<LessonLog[]>([]);
  const [logForm, setLogForm] = useState({
    attendance: 'Present',
    surahRange: '',
    tajweedRating: 4,
    revisionStatus: 'Good',
    homework: '',
    parentNote: '',
  });
  const [toast, setToast] = useState<string | null>(null);
  const [slotOverrides, setSlotOverrides] = useState<Record<string, boolean>>({});

  useEffect(() => {
    document.documentElement.dir = TRANSLATIONS[language]?.dir || 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    if (!user) return;

    Promise.all([
      fetchTeacherData(),
      loadPremiumCourses()
    ]).catch(error => console.error('Error fetching teacher dashboard data:', error));
  }, [user]);

  const loadPremiumCourses = async () => {
    if (!user) return;

    try {
      const items = await listAccessiblePremiumCoursesForUser({
        userId: user.uid,
        role: 'teacher'
      });
      setPremiumCourses(items.slice(0, 6));
    } catch (error) {
      console.error('Failed to load teacher premium courses:', error);
    }
  };

  const fetchTeacherData = async () => {
    if (!user) return;

    try {
      const teacherRecord = await getTeacherByUserId(user.uid);
      if (teacherRecord) {
        setTeacher(teacherRecord as unknown as TeacherData);
        const sessions = await listTeacherLiveClassSessions(teacherRecord.id);
        setTeacherSessions(sessions.slice(0, 5));
        if (teacherRecord.assignedStudentIds?.length) {
          const studentPromises = teacherRecord.assignedStudentIds.slice(0, 3).map(id =>
            getStudentById(id).catch(() => null)
          );
          const assignedStudents = (await Promise.all(studentPromises)).filter(Boolean) as StudentData[];
          setStudents(assignedStudents);
        }
      }
    } catch (error) {
      console.error('Error fetching teacher data:', error);
    }
  };

  const openLogger = (classId: string, topic: string) => {
    setLoggerClassId(classId);
    setLogForm({
      attendance: 'Present',
      surahRange: topic,
      tajweedRating: 4,
      revisionStatus: 'Good',
      homework: '',
      parentNote: '',
    });
    setLoggerOpen(true);
  };

  const saveLog = () => {
    const queued = teacherQueue.find(q => q.id === loggerClassId);
    if (!queued) return;
    const entry: LessonLog = {
      id: `log-${Date.now()}`,
      classId: queued.id,
      student: queued.student,
      attendance: logForm.attendance,
      surahRange: logForm.surahRange,
      tajweedRating: logForm.tajweedRating,
      revisionStatus: logForm.revisionStatus,
      homework: logForm.homework,
      parentNote: logForm.parentNote,
      loggedAt: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
    };
    setLogs(prev => [entry, ...prev]);
    setLoggerOpen(false);
    setToast(`Lesson log saved for ${queued.student} — parent note queued.`);
  };

  const isSlotAvailable = (dayIdx: number, slotIdx: number) => {
    const key = `${dayIdx}-${slotIdx}`;
    if (key in slotOverrides) return slotOverrides[key];
    return availability.available[dayIdx]?.[slotIdx] ?? false;
  };

  if (loading) {
    return (
      <div className="-m-8 -mt-24 min-h-screen bg-[#FAF8F3] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#0E745E] border-t-transparent"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: t?.myStudents || 'My Students',
      value: teacher?.currentStudents ?? roster.length,
      subtitle: teacher ? `of ${teacher.maxStudents} max` : 'Sample roster',
      icon: Users,
      tile: 'bg-[#0E745E]/10 text-[#0E745E]',
    },
    {
      title: t?.activeClasses || 'Active Lessons',
      value: students.length || teacherQueue.length,
      subtitle: t?.thisWeek || 'This week',
      icon: BookOpen,
      tile: 'bg-[#C89B3C]/10 text-[#C89B3C]',
    },
    {
      title: t?.attendanceRate || 'Attendance Rate',
      value: '95%',
      subtitle: t?.last30Days || 'Last 30 days',
      icon: Calendar,
      tile: 'bg-[#0E745E]/10 text-[#0E745E]',
    },
    {
      title: t?.avgProgress || 'Avg. Progress',
      value: '78%',
      subtitle: t?.studentCompletion || 'Student completion',
      icon: TrendingUp,
      tile: 'bg-[#C89B3C]/10 text-[#C89B3C]',
    },
  ];

  const loggerClass = teacherQueue.find(q => q.id === loggerClassId);

  return (
    <div className="-m-8 -mt-24 min-h-screen bg-[#FAF8F3] text-[#071A16] p-4 sm:p-8 pt-24">
      <div className="space-y-6 sm:space-y-8 max-w-6xl mx-auto">
        {toast && (
          <div className="rounded-xl bg-[#071A16] text-white px-4 py-3 text-sm font-semibold shadow-lg flex items-center gap-2">
            <CheckCircle2 size={18} className="text-[#E5B85B] shrink-0" /> {toast}
          </div>
        )}

        {/* Header */}
        <div>
          <p className="eyebrow text-[#0E745E]">Teacher Dashboard</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#071A16] mt-1">
            {t?.welcome || 'Welcome back'}{teacher ? `, ${teacher.fullName}` : ''}!
          </h1>
          <p className="text-[#071A16]/60 mt-1">Here&apos;s an overview of your teaching activities</p>
          {!teacher && (
            <p className="mt-3 rounded-xl bg-[#C89B3C]/10 border border-[#C89B3C]/30 px-4 py-3 text-sm text-[#071A16]/80">
              No teacher profile is linked to this account yet — please contact the administrator to set one up.
              The sample queue and roster below show what your dashboard looks like once assigned.
            </p>
          )}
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
                <h3 className="text-3xl font-bold text-[#071A16] mt-4">{card.value}</h3>
                <p className="text-sm font-semibold text-[#071A16]/70">{card.title}</p>
                <p className="text-xs text-[#071A16]/45 mt-1">{card.subtitle}</p>
              </div>
            );
          })}
        </div>

        {/* (a) Today's Teaching Queue — sample data */}
        <div className={`${lightCard} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
            <h2 className={sectionTitle}>Today&apos;s Teaching Queue</h2>
            <span className="text-xs font-bold text-[#071A16]/50 uppercase tracking-wider">
              {teacherQueue.length} one-on-one classes · sample schedule
            </span>
          </div>
          <p className="text-sm text-[#071A16]/55 mb-5">
            Both times are shown so nobody misses a class — your local time and the student&apos;s local time.
          </p>
          <div className="space-y-3">
            {teacherQueue.map((cls) => {
              const logged = logs.some(l => l.classId === cls.id);
              return (
                <div key={cls.id} className="rounded-xl border border-[#E5E7EB] p-4 sm:p-5 flex flex-col gap-4 md:flex-row md:items-center">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-full bg-[#0E745E]/10 text-[#0E745E] flex items-center justify-center shrink-0">
                      <Video size={22} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#071A16] truncate">{cls.student}</p>
                      <p className="text-sm text-[#071A16]/60 truncate">{cls.topic}</p>
                      <p className="text-xs text-[#071A16]/50 mt-0.5">{cls.level} · {cls.durationMin} min</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={15} className="text-[#0E745E]" />
                      <span className="font-bold text-[#071A16]">{cls.teacherLocalTime}</span>
                      <span className="text-[#071A16]/50">your time</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe size={15} className="text-[#C89B3C]" />
                      <span className="font-bold text-[#071A16]">{cls.studentLocalTime}</span>
                      <span className="text-[#071A16]/50">student&apos;s time</span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 md:flex-col lg:flex-row md:items-end">
                    <Link
                      to="/meetings"
                      className="btn-emerald inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Video size={16} /> Launch Class Room
                    </Link>
                    <button
                      type="button"
                      onClick={() => openLogger(cls.id, cls.topic)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#0E745E]/40 text-[#0E745E] text-sm font-bold hover:bg-[#0E745E]/5 transition-colors whitespace-nowrap"
                    >
                      <ClipboardPen size={16} /> {logged ? 'Log again' : 'Log Lesson'}
                    </button>
                  </div>
                  {logged && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0E745E]">
                      <CheckCircle2 size={14} /> Logged
                    </span>
                  )}
                  <p className="text-xs text-[#071A16]/55 md:basis-full">
                    Last lesson: {cls.lastLesson}
                  </p>
                </div>
              );
            })}
          </div>
          {logs.length > 0 && (
            <div className="mt-5">
              <h3 className="text-sm font-bold text-[#071A16] mb-3">Today&apos;s lesson logs (saved this session)</h3>
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="rounded-xl bg-[#0E745E]/5 border border-[#0E745E]/15 px-4 py-3 text-sm">
                    <p className="font-semibold text-[#071A16]">
                      {log.student} · {log.surahRange} · {log.loggedAt}
                    </p>
                    <p className="text-xs text-[#071A16]/60 mt-1">
                      {log.attendance} · Tajweed {log.tajweedRating}/5 · Revision: {log.revisionStatus}
                      {log.homework ? ` · Homework: ${log.homework}` : ''}
                      {log.parentNote ? ` · Note to parent: ${log.parentNote}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Premium Teaching Access */}
        <div className={`${lightCard} p-6`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className={sectionTitle}>Premium Teaching Access</h2>
              <p className="text-sm text-[#071A16]/55">Courses assigned to your teaching dashboard</p>
            </div>
            <Link to="/courses" className="text-sm font-semibold text-[#0E745E] hover:text-[#0A5948]">Browse public catalog</Link>
          </div>
          {premiumCourses.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto text-[#071A16]/25 mb-4" size={48} />
              <p className="text-[#071A16]/55">No premium courses assigned yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {premiumCourses.map((course) => (
                <div key={`${course.sourceType}-${course.courseId}`} className="bg-[#FAF8F3] hover:bg-[#0E745E]/5 border border-[#E5E7EB] rounded-xl p-4 transition-all flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-bold text-[#071A16] text-lg">{course.title}</h3>
                    <p className="text-xs text-[#071A16]/55 mt-1">{course.category} • {course.accessLabel}</p>
                    <p className="text-sm text-[#071A16]/50 mt-3 line-clamp-2">{course.description}</p>
                  </div>
                  <Link to={course.openPath} className="px-4 py-2 rounded-xl bg-[#0E745E]/10 text-[#0E745E] hover:bg-[#0E745E] hover:text-white transition whitespace-nowrap text-sm font-semibold">
                    Open
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* (c) Student Roster + Availability Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Student Roster</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">Sample roster — level and last lesson at a glance</p>
            <div className="space-y-3 mt-5">
              {roster.map((s) => (
                <div key={s.id} className="rounded-xl border border-[#E5E7EB] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-[#071A16]">{s.name}</p>
                    <span className="text-xs font-bold text-[#0E745E] bg-[#0E745E]/10 px-2.5 py-1 rounded-full whitespace-nowrap">
                      {s.attendancePct}% attendance
                    </span>
                  </div>
                  <p className="text-xs text-[#071A16]/55 mt-1">{s.level}</p>
                  <p className="text-sm text-[#071A16]/70 mt-2">Last: {s.lastLesson}</p>
                  <p className="text-sm text-[#071A16]/70">Next: {s.nextLesson}</p>
                </div>
              ))}
            </div>
            {teacher && students.length > 0 && (
              <div className="mt-5 pt-5 border-t border-[#E5E7EB]">
                <h3 className="text-sm font-bold text-[#071A16] mb-3">My Students (linked)</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {students.map((student) => (
                    <div key={student.id} className="bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl p-3">
                      <p className="font-bold text-[#071A16] text-sm">{student.fullName}</p>
                      <p className="text-xs text-[#071A16]/55">{student.currentCourse} · {student.level}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className={`${lightCard} p-6`}>
            <h2 className={sectionTitle}>Availability Manager</h2>
            <p className="text-sm text-[#071A16]/55 mt-1">Weekly recurring slots — tap a slot to toggle it (sample)</p>
            <div className="overflow-x-auto mt-5">
              <table className="w-full text-center text-xs min-w-[420px]">
                <thead>
                  <tr>
                    <th className="text-left font-bold text-[#071A16]/60 py-2 pr-2">Time</th>
                    {availability.days.map((d) => (
                      <th key={d} className="font-bold text-[#071A16]/60 py-2">{d}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {availability.slots.map((slot, slotIdx) => (
                    <tr key={slot}>
                      <td className="text-left font-semibold text-[#071A16]/70 py-1.5 pr-2 whitespace-nowrap">{slot}</td>
                      {availability.days.map((day, dayIdx) => {
                        const on = isSlotAvailable(dayIdx, slotIdx);
                        return (
                          <td key={day} className="py-1.5">
                            <button
                              type="button"
                              aria-label={`${day} ${slot} ${on ? 'available' : 'unavailable'}`}
                              onClick={() =>
                                setSlotOverrides(prev => ({ ...prev, [`${dayIdx}-${slotIdx}`]: !on }))
                              }
                              className={`h-7 w-7 mx-auto rounded-md transition-colors ${
                                on ? 'bg-[#0E745E] hover:bg-[#0A5948]' : 'bg-[#E5E7EB] hover:bg-[#C89B3C]/50'
                              }`}
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6 rounded-xl bg-[#FAF8F3] border border-[#E5E7EB] p-4">
              <h3 className="text-sm font-bold text-[#071A16] flex items-center gap-2">
                <Wallet size={16} className="text-[#C89B3C]" /> This month (sample)
              </h3>
              <div className="grid grid-cols-3 gap-3 mt-3 text-center">
                <div>
                  <p className="font-display text-xl font-bold text-[#071A16]">{availability.monthlySummary.hoursThisMonth}h</p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50">Teaching hours</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[#071A16]">{availability.monthlySummary.classesTaught}</p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50">Classes taught</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[#0E745E]">${availability.monthlySummary.payoutThisMonth}</p>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-[#071A16]/50">Payout · ${availability.monthlySummary.ratePerHour}/hr</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Today's Schedule (live sessions, existing logic) */}
        <div className={`${lightCard} p-6`}>
          <h2 className={sectionTitle + ' mb-6'}>Today&apos;s Schedule</h2>
          <div className="space-y-4">
            {teacherSessions.length > 0 ? (
              teacherSessions.map((session) => (
                <div key={session.id} className="flex items-center gap-4 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                  <div className="w-12 h-12 rounded-full bg-[#0E745E] flex items-center justify-center shrink-0">
                    <Clock size={24} className="text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-[#071A16] truncate">{session.lessonTitle}</p>
                    <p className="text-xs text-[#071A16]/55">{new Date(session.startsAt).toLocaleString()} • {session.courseName}</p>
                  </div>
                  {canJoinLiveClass(session) ? (
                    <Link
                      to={`/class/${session.id}`}
                      className="px-3 py-2 bg-[#0E745E] hover:bg-[#0A5948] text-white rounded-lg text-xs font-bold whitespace-nowrap"
                    >
                      Join
                    </Link>
                  ) : (
                    <span className="px-3 py-2 bg-[#E5E7EB] text-[#071A16]/70 rounded-lg text-xs font-bold whitespace-nowrap">
                      Upcoming
                    </span>
                  )}
                </div>
              ))
            ) : (
              <div className="flex items-center gap-4 p-4 bg-[#FAF8F3] border border-[#E5E7EB] rounded-xl">
                <div className="w-12 h-12 rounded-full bg-[#0E745E] flex items-center justify-center shrink-0">
                  <Clock size={24} className="text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#071A16]">No lessons scheduled yet</p>
                  <p className="text-xs text-[#071A16]/55">Open My Lessons to set class time for each lesson.</p>
                </div>
                <Link to="/teacher/lessons" className="px-3 py-2 bg-[#0E745E]/10 text-[#0E745E] hover:bg-[#0E745E] hover:text-white rounded-lg text-xs font-bold whitespace-nowrap">
                  Schedule
                </Link>
              </div>
            )}
          </div>
          <p className="text-xs text-[#071A16]/45 mt-4 flex items-center gap-1.5">
            <DollarSign size={13} /> Payouts are calculated from logged teaching hours.
          </p>
        </div>
      </div>

      {/* (b) 20-Second Post-Class Lesson Logger — modal */}
      {loggerOpen && loggerClass && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-[#071A16]/60 backdrop-blur-sm p-0 sm:p-6" onClick={() => setLoggerOpen(false)}>
          <div
            className="bg-white rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl font-bold text-[#071A16]">Log Lesson — 20 seconds</h3>
                <p className="text-sm text-[#071A16]/55 mt-1">{loggerClass.student} · {loggerClass.topic}</p>
              </div>
              <button
                type="button"
                onClick={() => setLoggerOpen(false)}
                className="p-2 rounded-lg hover:bg-[#FAF8F3] text-[#071A16]/60"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">Attendance</label>
                <select
                  value={logForm.attendance}
                  onChange={(e) => setLogForm({ ...logForm, attendance: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#071A16] focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
                >
                  <option>Present</option>
                  <option>Late</option>
                  <option>Absent</option>
                  <option>Excused</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">Surah &amp; Ayah Range</label>
                <input
                  value={logForm.surahRange}
                  onChange={(e) => setLogForm({ ...logForm, surahRange: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-sm text-[#071A16] focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
                  placeholder="e.g. Surah Al-Mulk · Ayah 1–10"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">
                  Tajweed Rating — {logForm.tajweedRating}/5
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setLogForm({ ...logForm, tajweedRating: n })}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-bold border transition-colors ${
                        logForm.tajweedRating === n
                          ? 'bg-[#0E745E] text-white border-[#0E745E]'
                          : 'border-[#E5E7EB] text-[#071A16]/60 hover:border-[#0E745E]/50'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">Revision Status</label>
                <select
                  value={logForm.revisionStatus}
                  onChange={(e) => setLogForm({ ...logForm, revisionStatus: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#071A16] focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
                >
                  <option>Excellent</option>
                  <option>Good</option>
                  <option>Needs practice</option>
                  <option>Weak — repeat next class</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">Homework</label>
                <input
                  value={logForm.homework}
                  onChange={(e) => setLogForm({ ...logForm, homework: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-sm text-[#071A16] focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
                  placeholder="e.g. Revise Ayah 6–10 three times"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-[#071A16]/60 mb-1.5">Note to Parent</label>
                <textarea
                  value={logForm.parentNote}
                  onChange={(e) => setLogForm({ ...logForm, parentNote: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-sm text-[#071A16] focus:outline-none focus:ring-2 focus:ring-[#0E745E]/40"
                  placeholder="Short note for the parent's feedback feed"
                />
              </div>
              <button
                type="button"
                onClick={saveLog}
                className="btn-emerald w-full justify-center"
              >
                Save Lesson Log
              </button>
              <p className="text-xs text-center text-[#071A16]/45">Saved to this session only — no backend connected yet.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherDashboard;

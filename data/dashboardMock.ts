// ---------------------------------------------------------------------------
// dashboardMock.ts — SAMPLE / DEMO data for the 4-role dashboards only.
// ---------------------------------------------------------------------------
// Firestore is DISABLED in this project, so the new dashboard widgets run on
// this typed mock data. Every entry is CLEARLY GENERIC sample data — no real
// people's names are used anywhere ("Sample Learner", "Child A", "Child B",
// "Sample Teacher", "Sample Parent"). Replace with live reads only once a
// real backend is connected; do not treat these numbers as real records.
// ---------------------------------------------------------------------------

export type AttendanceStatus = 'present' | 'excused' | 'missed' | 'upcoming';

export interface MonthDay {
  day: number;
  status: AttendanceStatus;
}

export interface ChildMock {
  id: string;
  name: string;
  level: string;
  course: string;
  streakDays: number;
  attendance: {
    present: number;
    excused: number;
    missed: number;
    totalHours: number;
    monthGrid: MonthDay[];
  };
  feedback: { id: string; date: string; teacher: string; note: string }[];
  milestones: { id: string; title: string; date: string; done: boolean }[];
  surahsMemorized: number;
  currentSurah: string;
}

export interface CertificateMock {
  id: string;
  title: 'Qaida Complete' | 'Juz Amma' | 'Tajweed Level 1' | 'Full Hifz';
  date: string;
  status: 'verified' | 'in-progress';
}

export interface AssignmentMock {
  id: string;
  title: string;
  detail: string;
  due: string;
  done: boolean;
}

export interface QueuedClassMock {
  id: string;
  student: string;
  level: string;
  topic: string;
  teacherLocalTime: string;
  studentLocalTime: string;
  lastLesson: string;
  durationMin: number;
}

export interface RosterStudentMock {
  id: string;
  name: string;
  level: string;
  lastLesson: string;
  nextLesson: string;
  attendancePct: number;
}

export interface ApplicantMock {
  id: string;
  name: string;
  role: 'Student' | 'Teacher';
  course: string;
  appliedOn: string;
  note: string;
}

// --- Student ----------------------------------------------------------------

export const nextClass = {
  topic: 'Surah Al-Mulk · Ayah 1–10',
  teacher: 'Sample Teacher (Ijazah-certified)',
  startsAt: Date.now() + 1000 * 60 * 95, // 95 minutes from page load — countdown ticks
  durationMin: 45,
  course: 'Hifz Track · Juz 7',
};

export const hifzProgress = {
  juzMemorized: 6,
  juzInRevision: 3,
  currentJuz: 7,
  surahsMemorized: 42,
  streakDays: 18,
  totalJuz: 30,
  totalSurahs: 114,
};

export const tajweedScores = {
  makharij: 82,
  ghunnah: 76,
  madd: 88,
  fluency: 79,
};

export const assignments: AssignmentMock[] = [
  { id: 'asg-1', title: 'Revise Surah Al-Mulk, Ayah 1–5', detail: 'Recite 3 times and record audio', due: 'Today', done: true },
  { id: 'asg-2', title: 'Memorize Surah Al-Mulk, Ayah 6–10', detail: 'New lesson — repeat after your teacher', due: 'Today', done: false },
  { id: 'asg-3', title: 'Tajweed drill: Ghunnah practice', detail: 'Complete the Ghunnah exercise set', due: 'Tomorrow', done: false },
  { id: 'asg-4', title: 'Sabaq revision: Juz 6, last 2 pages', detail: 'Revision before the next live class', due: 'Tomorrow', done: false },
  { id: 'asg-5', title: 'Listen: Surah Al-Mulk recitation', detail: 'Listen once with the Arabic Learning Platform', due: 'This week', done: true },
];

export const certificates: CertificateMock[] = [
  { id: 'cert-1', title: 'Qaida Complete', date: '2026-08-14', status: 'verified' },
  { id: 'cert-2', title: 'Juz Amma', date: '2026-10-02', status: 'verified' },
  { id: 'cert-3', title: 'Tajweed Level 1', date: '2026-11-10', status: 'verified' },
  { id: 'cert-4', title: 'Full Hifz', date: '—', status: 'in-progress' },
];

// --- Parent -----------------------------------------------------------------

// Deterministic month grid for the current month: mostly present, a couple of
// excused/missed days, future days marked upcoming. Counts are derived from
// the grid so the numbers always agree with the calendar.
function buildMonthGrid(seed: number): MonthDay[] {
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const grid: MonthDay[] = [];
  for (let day = 1; day <= daysInMonth; day++) {
    if (day > now.getDate()) {
      grid.push({ day, status: 'upcoming' });
      continue;
    }
    const roll = (day * 7 + seed * 13) % 23;
    if (roll === 5) grid.push({ day, status: 'excused' });
    else if (roll === 11) grid.push({ day, status: 'missed' });
    else grid.push({ day, status: 'present' });
  }
  return grid;
}

function attendanceFromGrid(grid: MonthDay[], totalHours: number) {
  return {
    present: grid.filter(d => d.status === 'present').length,
    excused: grid.filter(d => d.status === 'excused').length,
    missed: grid.filter(d => d.status === 'missed').length,
    totalHours,
    monthGrid: grid,
  };
}

const childAGrid = buildMonthGrid(3);
const childBGrid = buildMonthGrid(8);

export const children: ChildMock[] = [
  {
    id: 'child-a',
    name: 'Child A',
    level: 'Intermediate',
    course: 'Hifz Track · Juz 7',
    streakDays: 18,
    attendance: attendanceFromGrid(childAGrid, 22),
    feedback: [
      { id: 'fb-a1', date: '2026-11-27', teacher: 'Sample Teacher', note: 'Makharij much clearer this week — the noon and meem sounds are steady now.' },
      { id: 'fb-a2', date: '2026-11-25', teacher: 'Sample Teacher', note: 'Finished Surah Al-Mulk Ayah 1–5 with only one correction. Keep the daily revision after Maghrib.' },
      { id: 'fb-a3', date: '2026-11-22', teacher: 'Sample Teacher', note: 'Good focus in class. Please practise the Ghunnah drill before the next lesson.' },
    ],
    milestones: [
      { id: 'ms-a1', title: 'Noorani Qaida completed', date: '2026-08-14', done: true },
      { id: 'ms-a2', title: 'Juz Amma memorized', date: '2026-10-02', done: true },
      { id: 'ms-a3', title: 'Tajweed Level 1 passed', date: '2026-11-10', done: true },
      { id: 'ms-a4', title: 'Juz 7 half-way (Surah Al-Mulk)', date: 'In progress', done: false },
    ],
    surahsMemorized: 42,
    currentSurah: 'Surah Al-Mulk',
  },
  {
    id: 'child-b',
    name: 'Child B',
    level: 'Beginner',
    course: 'Noorani Qaida · Level 2',
    streakDays: 9,
    attendance: attendanceFromGrid(childBGrid, 16),
    feedback: [
      { id: 'fb-b1', date: '2026-11-27', teacher: 'Sample Teacher', note: 'Letter recognition is improving fast — Alif to Seen are now solid.' },
      { id: 'fb-b2', date: '2026-11-24', teacher: 'Sample Teacher', note: 'Please practise joining letters at home for 10 minutes a day.' },
    ],
    milestones: [
      { id: 'ms-b1', title: 'Arabic letters recognized', date: '2026-09-20', done: true },
      { id: 'ms-b2', title: 'Joined letters started', date: '2026-11-15', done: true },
      { id: 'ms-b3', title: 'Noorani Qaida half-way', date: 'In progress', done: false },
    ],
    surahsMemorized: 3,
    currentSurah: 'Surah Al-Ikhlas',
  },
];

export const billing = {
  plan: 'Growth',
  monthly: 25, // Growth tier — matches the $15 / $25 / $40 pricing tiers
  nextBilling: '2026-12-29',
  invoices: [
    { id: 'inv-2026-11', date: '2026-11-29', amount: 25, status: 'Paid' },
    { id: 'inv-2026-10', date: '2026-10-29', amount: 25, status: 'Paid' },
    { id: 'inv-2026-09', date: '2026-09-29', amount: 25, status: 'Paid' },
  ],
};

// --- Teacher ----------------------------------------------------------------

export const teacherQueue: QueuedClassMock[] = [
  {
    id: 'q-1',
    student: 'Sample Learner 1',
    level: 'Intermediate · Hifz',
    topic: 'Surah Al-Mulk · Ayah 1–10',
    teacherLocalTime: '09:00 PKT',
    studentLocalTime: '05:00 EST',
    lastLesson: 'Finished Ayah 1–5; Ghunnah needs one more drill.',
    durationMin: 45,
  },
  {
    id: 'q-2',
    student: 'Sample Learner 2',
    level: 'Beginner · Qaida',
    topic: 'Noorani Qaida · Joined letters',
    teacherLocalTime: '10:00 PKT',
    studentLocalTime: '06:00 EST',
    lastLesson: 'Letters Alif–Seen recognized; joining started.',
    durationMin: 30,
  },
  {
    id: 'q-3',
    student: 'Sample Learner 3',
    level: 'Advanced · Tajweed',
    topic: 'Madd rules · Revision of Juz 29',
    teacherLocalTime: '11:30 PKT',
    studentLocalTime: '07:30 EST',
    lastLesson: 'Madd Munfasil clear; Madd Muttasil still shaky.',
    durationMin: 45,
  },
  {
    id: 'q-4',
    student: 'Sample Learner 4',
    level: 'Intermediate · Tajweed',
    topic: 'Surah Al-Kahf · Ayah 1–10',
    teacherLocalTime: '14:00 PKT',
    studentLocalTime: '10:00 EST',
    lastLesson: 'First 5 ayahs memorized; Qalqalah to review.',
    durationMin: 45,
  },
];

export const roster: RosterStudentMock[] = [
  { id: 'r-1', name: 'Sample Learner 1', level: 'Intermediate · Hifz', lastLesson: 'Surah Al-Mulk · Ayah 1–5', nextLesson: 'Surah Al-Mulk · Ayah 6–10', attendancePct: 96 },
  { id: 'r-2', name: 'Sample Learner 2', level: 'Beginner · Qaida', lastLesson: 'Joined letters intro', nextLesson: 'Joined letters practice', attendancePct: 92 },
  { id: 'r-3', name: 'Sample Learner 3', level: 'Advanced · Tajweed', lastLesson: 'Madd rules revision', nextLesson: 'Juz 29 revision test', attendancePct: 98 },
  { id: 'r-4', name: 'Sample Learner 4', level: 'Intermediate · Tajweed', lastLesson: 'Surah Al-Kahf · Ayah 1–5', nextLesson: 'Surah Al-Kahf · Ayah 6–10', attendancePct: 90 },
  { id: 'r-5', name: 'Sample Learner 5', level: 'Beginner · Qaida', lastLesson: 'Letter sounds review', nextLesson: 'Harakat introduction', attendancePct: 88 },
];

export const availability = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const,
  slots: ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] as const,
  // available[dayIndex][slotIndex]
  available: [
    [true, true, true, false, true, true, false],
    [true, true, false, true, true, false, true],
    [false, true, true, true, false, true, true],
    [true, true, true, true, true, false, false],
    [true, false, true, true, true, true, false],
    [true, true, false, false, true, true, true],
    [false, false, true, true, false, true, true],
  ] as boolean[][],
  monthlySummary: {
    hoursThisMonth: 46,
    ratePerHour: 12,
    payoutThisMonth: 552, // 46 hours × $12/hr
    classesTaught: 58,
  },
};

// --- Admin ------------------------------------------------------------------

export const adminKpis = {
  activeStudents: 128,
  trialBookingsWeek: 14,
  conversionPct: 32,
  mrr: 3420,
  activeTeachers: 9,
};

export const admissionsQueue: ApplicantMock[] = [
  { id: 'adm-1', name: 'Sample Applicant 1', role: 'Student', course: 'Hifz Track', appliedOn: '2026-11-28', note: 'Wants evening classes (PKT).' },
  { id: 'adm-2', name: 'Sample Applicant 2', role: 'Teacher', course: 'Tajweed & Hifz', appliedOn: '2026-11-27', note: 'Ijazah certificate attached for review.' },
  { id: 'adm-3', name: 'Sample Applicant 3', role: 'Student', course: 'Noorani Qaida', appliedOn: '2026-11-26', note: 'Beginner — first time learning Quran.' },
];

export const contentSync = {
  courses: 12,
  storeArticles: 8,
  latestVideo: 'Signs of the Hour — The Ten Major Signs (Part 1)',
  lastSynced: '2026-11-28',
};

export const whatsappSupport = 'https://wa.me/923195807382';

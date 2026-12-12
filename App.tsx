import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { SettingsProvider } from './contexts/SettingsContext';
import AdminLayout from './components/admin/AdminLayout';
import TeacherLayout from './components/teacher/TeacherLayout';
import StudentLayout from './components/student/StudentLayout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import ScrollRevealInit from './components/motion/ScrollRevealInit';
import { RouteSeo } from './components/Seo';
import WhatsAppButton from './components/WhatsAppButton';
import { supabase } from './services/supabase';

/**
 * Logs one row per page visit into Supabase (page_views) so the academy
 * can see how many people visit and which pages they read. One row per
 * route change; a per-session id (kept in sessionStorage) lets the daily
 * report count unique visitors as well as total views. Also sends a
 * page_view to Google Analytics (GA4) on every route change, since this
 * is a single-page app and the GA tag alone only sees the first load.
 * Silent on failure — tracking must never break the page for the visitor.
 */
const PageViewTracker: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => {
    try {
      let sessionId = sessionStorage.getItem('ma_session');
      if (!sessionId) {
        sessionId = Math.random().toString(36).slice(2) + Date.now().toString(36);
        sessionStorage.setItem('ma_session', sessionId);
      }
      supabase.from('page_views').insert({
        path: pathname,
        session_id: sessionId,
        referrer: document.referrer || '',
      }).then(({ error }) => {
        if (error) console.warn('Page view not recorded:', error.message);
      });
    } catch (e) {
      // Tracking must never break the page.
    }
    try {
      const gtagFn = (window as any).gtag;
      if (typeof gtagFn === 'function') {
        gtagFn('config', 'G-KWTJQGLED7', { page_path: pathname });
      }
    } catch (e) {
      // GA failure must never break the page either.
    }
  }, [pathname]);
  return null;
};

const HomePage = React.lazy(() => import('./pages/HomePage'));
const LoginPage = React.lazy(() => import('./pages/auth/LoginPage'));
const AdminLoginPage = React.lazy(() => import('./pages/auth/AdminLoginPage'));
const AdminResetPasswordPage = React.lazy(() => import('./pages/auth/AdminResetPasswordPage'));
const CompleteProfilePage = React.lazy(() => import('./pages/auth/CompleteProfilePage'));
const QuickStudentLogin = React.lazy(() => import('./pages/auth/QuickStudentLogin'));
const QuickTeacherLogin = React.lazy(() => import('./pages/auth/QuickTeacherLogin'));
const RegisterPage = React.lazy(() => import('./pages/auth/RegisterPage'));
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const TeacherDashboard = React.lazy(() => import('./pages/teacher/TeacherDashboard'));
const StudentDashboard = React.lazy(() => import('./pages/student/StudentDashboard'));
const StudentProgress = React.lazy(() => import('./pages/student/StudentProgress'));
const StudentAttendance = React.lazy(() => import('./pages/student/StudentAttendance'));
const StudentFees = React.lazy(() => import('./pages/student/StudentFees'));
const StudentAnnouncements = React.lazy(() => import('./pages/student/StudentAnnouncements'));
const StudentProfile = React.lazy(() => import('./pages/student/StudentProfile'));
const AutomatedCoursePlayer = React.lazy(() => import('./pages/student/AutomatedCoursePlayer'));
const CoursesPage = React.lazy(() => import('./pages/CoursesPage'));
const CourseDetailPage = React.lazy(() => import('./pages/CourseDetailPage'));
const AboutUs = React.lazy(() => import('./pages/AboutUs'));
const StudyLibraryPage = React.lazy(() => import('./pages/StudyLibraryPage'));
const ContactUs = React.lazy(() => import('./pages/ContactUs'));
const ArticlesPage = React.lazy(() => import('./pages/ArticlesPage'));
const LinksPage = React.lazy(() => import('./pages/LinksPage'));
const VideosPage = React.lazy(() => import('./pages/VideosPage'));
const QuranPage = React.lazy(() => import('./pages/QuranPage'));
const QuranSurahPage = React.lazy(() => import('./pages/QuranSurahPage'));
const ToolsIndexPage = React.lazy(() => import('./pages/tools/ToolsIndexPage'));
const PrayerTimesPage = React.lazy(() => import('./pages/tools/PrayerTimesPage'));
const QiblaPage = React.lazy(() => import('./pages/tools/QiblaPage'));
const HijriConverterPage = React.lazy(() => import('./pages/tools/HijriConverterPage'));
const ZakatCalculatorPage = React.lazy(() => import('./pages/tools/ZakatCalculatorPage'));
const DuaLibraryPage = React.lazy(() => import('./pages/tools/DuaLibraryPage'));
const TasbihPage = React.lazy(() => import('./pages/tools/TasbihPage'));
const NamesOfAllahPage = React.lazy(() => import('./pages/tools/NamesOfAllahPage'));
const VerseSearchPage = React.lazy(() => import('./pages/tools/VerseSearchPage'));
const RamadanCountdownPage = React.lazy(() => import('./pages/tools/RamadanCountdownPage'));
const DailyHadithPage = React.lazy(() => import('./pages/tools/DailyHadithPage'));
const ArabicLearningPage = React.lazy(() => import('./pages/tools/ArabicLearningPage'));
const TajweedLabPage = React.lazy(() => import('./pages/tools/TajweedLabPage'));
const QuizPage = React.lazy(() => import('./pages/tools/QuizPage'));
const HifzTrackerPage = React.lazy(() => import('./pages/tools/HifzTrackerPage'));
const HifzPlannerPage = React.lazy(() => import('./pages/tools/HifzPlannerPage'));
const WorksheetGeneratorPage = React.lazy(() => import('./pages/tools/WorksheetGeneratorPage'));
const VideoDetailPage = React.lazy(() => import('./pages/VideoDetailPage'));
const ArticleDetailPage = React.lazy(() => import('./pages/ArticleDetailPage'));
const FAQPage = React.lazy(() => import('./pages/FAQPage'));
const PrivacyPolicy = React.lazy(() => import('./pages/PrivacyPolicy'));
const TermsPage = React.lazy(() => import('./pages/TermsPage'));
const AdmissionsPage = React.lazy(() => import('./pages/AdmissionsPage'));
const StudentProgressPage = React.lazy(() => import('./pages/StudentProgressPage'));
const AdminAnalyticsPage = React.lazy(() => import('./pages/AdminAnalyticsPage'));
const StartLearningPage = React.lazy(() => import('./pages/StartLearningPage'));
const AutomatedCourseDetailPage = React.lazy(() => import('./pages/AutomatedCourseDetailPage'));
const ParentDashboard = React.lazy(() => import('./pages/parent/ParentDashboard'));
const KnowledgeStoreHome = React.lazy(() => import('./pages/store/KnowledgeStoreHome'));
const KnowledgeStoreCategory = React.lazy(() => import('./pages/store/KnowledgeStoreCategory'));
const KnowledgeStoreProduct = React.lazy(() => import('./pages/store/KnowledgeStoreProduct'));
const KnowledgeStoreDashboard = React.lazy(() => import('./pages/store/KnowledgeStoreDashboard'));
const MeetingsHubPage = React.lazy(() => import('./pages/MeetingsHubPage'));
const InAppMeetingPage = React.lazy(() => import('./pages/InAppMeetingPage'));

// Hifz Qur'an Memorization System
const HifzCoursePage = React.lazy(() => import('./pages/HifzCoursePage'));
const HifzDebug = React.lazy(() => import('./pages/HifzDebug'));

// Arabic Learning Platform
const ArabicLearningPlatform = React.lazy(() => import('./pages/student/ArabicLearningPlatform'));

// Quran Tajweed Learning Platform
const QuranTajweedPlatform = React.lazy(() => import('./pages/student/QuranTajweedPlatform'));

const QuranTranslationCoursePage = React.lazy(() => import('./pages/student/QuranTranslationCoursePage'));
const StudentQuranTranslationPage = React.lazy(() => import('./pages/student/StudentQuranTranslationPage'));
const IslamicStudiesCoursePage = React.lazy(() => import('./pages/student/IslamicStudiesCoursePage'));
const StudentIslamicStudiesPage = React.lazy(() => import('./pages/student/StudentIslamicStudiesPage'));
const NooraniQaidaCoursePage = React.lazy(() => import('./pages/student/NooraniQaidaCoursePage'));
const StudentNooraniQaidaPage = React.lazy(() => import('./pages/student/StudentNooraniQaidaPage'));

// Teacher Pages
const MyStudents = React.lazy(() => import('./pages/teacher/MyStudents'));
const TeacherAttendance = React.lazy(() => import('./pages/teacher/TeacherAttendance'));
const Lessons = React.lazy(() => import('./pages/teacher/Lessons'));
const TeacherAnnouncements = React.lazy(() => import('./pages/teacher/TeacherAnnouncements'));
const TeacherQuranTranslationPage = React.lazy(() => import('./pages/teacher/TeacherQuranTranslationPage'));
const TeacherIslamicStudiesPage = React.lazy(() => import('./pages/teacher/TeacherIslamicStudiesPage'));
const TeacherNooraniQaidaPage = React.lazy(() => import('./pages/teacher/TeacherNooraniQaidaPage'));

// Admin Pages
const CreateNewCourse = React.lazy(() => import('./pages/admin/courses/CreateNewCourse'));
const CreateCourse = React.lazy(() => import('./pages/admin/courses/CreateCourse'));
const CourseDetails = React.lazy(() => import('./pages/admin/courses/CourseDetails'));
const CourseList = React.lazy(() => import('./pages/admin/courses/CourseList'));
const LessonsManager = React.lazy(() => import('./pages/admin/courses/LessonsManager'));
const MediaLibrary = React.lazy(() => import('./pages/admin/courses/MediaLibrary'));
const NooraniQaidaManagement = React.lazy(() => import('./pages/admin/courses/NooraniQaidaManagement'));
const AddStudent = React.lazy(() => import('./pages/admin/students/AddStudent'));
const StudentManagement = React.lazy(() => import('./pages/admin/StudentManagement'));
const ProgressRecords = React.lazy(() => import('./pages/admin/students/ProgressRecords'));
const AdmissionRequests = React.lazy(() => import('./pages/admin/AdmissionRequests'));
const SignupApprovals = React.lazy(() => import('./pages/admin/SignupApprovals'));
const AddTeacher = React.lazy(() => import('./pages/admin/teachers/AddTeacher'));
const TeacherManagement = React.lazy(() => import('./pages/admin/TeacherManagement'));
const TeacherSchedule = React.lazy(() => import('./pages/admin/teachers/TeacherSchedule'));
const Attendance = React.lazy(() => import('./pages/admin/Attendance'));
const HomeworkList = React.lazy(() => import('./pages/admin/academic/HomeworkList'));
const ExamsAndQuizzes = React.lazy(() => import('./pages/admin/academic/ExamsAndQuizzes'));
const Results = React.lazy(() => import('./pages/admin/academic/Results'));
const FeeManagement = React.lazy(() => import('./pages/admin/FeeManagement'));
const FeePlans = React.lazy(() => import('./pages/admin/fees/FeePlans'));
const Invoices = React.lazy(() => import('./pages/admin/fees/Invoices'));
const Payments = React.lazy(() => import('./pages/admin/fees/Payments'));
const FinancialReports = React.lazy(() => import('./pages/admin/fees/FinancialReports'));
const AnnouncementsPage = React.lazy(() => import('./pages/admin/communication/AnnouncementsPage'));
const Messages = React.lazy(() => import('./pages/admin/communication/Messages'));
const HomePageCMS = React.lazy(() => import('./pages/admin/cms/HomePageCMS'));
const CoursesPageCMS = React.lazy(() => import('./pages/admin/cms/CoursesPageCMS'));
const MediaBannersCMS = React.lazy(() => import('./pages/admin/cms/MediaBannersCMS'));
const PostManagerCMS = React.lazy(() => import('./pages/admin/cms/PostManagerCMS'));
const AdminManagement = React.lazy(() => import('./pages/admin/settings/AdminManagement'));
const PricingPackages = React.lazy(() => import('./pages/admin/packages/PackageManagement'));
const AdminFeaturesPage = React.lazy(() => import('./pages/admin/AdminFeaturesPage'));
const AdminStoreDashboard = React.lazy(() => import('./pages/admin/store/StoreDashboard'));
const SettingsDashboard = React.lazy(() => import('./pages/admin/settings/SettingsDashboard'));
const AICopilot = React.lazy(() => import('./pages/admin/AICopilot'));

// AI Center & Feature Pages
const AICenterDashboard = React.lazy(() => import('./pages/admin/AICenterDashboard'));
const AITutorChat = React.lazy(() => import('./components/ai/AITutorChat'));
const AIRecitationCoach = React.lazy(() => import('./components/ai/AIRecitationCoach'));
const AIHifzTracker = React.lazy(() => import('./components/ai/AIHifzTracker'));
const AIQuizGenerator = React.lazy(() => import('./components/ai/AIQuizGenerator'));
const AIQuranExplainer = React.lazy(() => import('./components/ai/AIQuranExplainer'));
const AILearningPath = React.lazy(() => import('./components/ai/AILearningPath'));
const AIParentReport = React.lazy(() => import('./components/ai/AIParentReport'));
const AIRecommendations = React.lazy(() => import('./components/ai/AIRecommendations'));
const AITeacherTools = React.lazy(() => import('./components/ai/AITeacherTools'));
const CourseLearningPage = React.lazy(() => import('./pages/CourseLearningPage'));
const CreateCoursePage = React.lazy(() => import('./pages/CreateCoursePage'));
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'));

// Error Boundary component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean; error: Error | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: 'white', padding: '40px', textAlign: 'center', backgroundColor: '#050a12', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
          <div style={{ fontSize: '64px' }}>⚠️</div>
          <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Something went wrong</h1>
          <p style={{ color: '#94a3b8', maxWidth: '400px' }}>An unexpected error occurred. Please refresh the page or try again later.</p>
          <button onClick={() => window.location.reload()} style={{ marginTop: '12px', padding: '12px 32px', background: 'linear-gradient(to right, #3b82f6, #f59e0b)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer', fontSize: '14px', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Scroll to top on route change
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  React.useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
};

const LoadingFallback = () => {
  return (
    <div style={{ color: 'white', padding: '40px', textAlign: 'center', backgroundColor: '#0a0f2b', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ fontSize: '18px', marginBottom: '20px' }}>Loading...</div>
      <div style={{ width: '40px', height: '40px', border: '4px solid #38bdf8', borderTop: '4px solid transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <SettingsProvider>
            <ErrorBoundary>
            <ScrollToTop />
            <RouteSeo />
            <PageViewTracker />
            <WhatsAppButton />
            <ScrollRevealInit />
            <React.Suspense fallback={<LoadingFallback />}>
            <Routes>
            {/* Public Routes */}
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<AdminLoginPage />} />
            <Route path="/dashboard/reset-password" element={<AdminResetPasswordPage />} />
            <Route path="/complete-profile" element={<CompleteProfilePage />} />
            <Route path="/quick-admin" element={<Navigate to="/dashboard" replace />} />
            <Route path="/quick-admin-login" element={<Navigate to="/dashboard" replace />} />
            <Route path="/quick-student" element={<QuickStudentLogin />} />
            <Route path="/quick-student-login" element={<QuickStudentLogin />} />
            <Route path="/quick-teacher" element={<QuickTeacherLogin />} />
            <Route path="/quick-teacher-login" element={<QuickTeacherLogin />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/noorani-qaida" element={<NooraniQaidaCoursePage />} />
            <Route path="/courses/quran-translation" element={<Navigate to="/quran-translation" replace />} />
            <Route path="/courses/islamic-studies" element={<Navigate to="/islamic-studies" replace />} />
            <Route path="/courses/:courseId" element={<CourseDetailPage />} />
            <Route path="/automated/:courseId" element={<AutomatedCourseDetailPage />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/resources" element={<StudyLibraryPage />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/learn/:courseId" element={<CourseLearningPage />} />
            <Route path="/create-course" element={<CreateCoursePage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/privacy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/links" element={<LinksPage />} />
            <Route path="/videos" element={<VideosPage />} />
            <Route path="/quran" element={<QuranPage />} />
            <Route path="/quran/:surahNumber" element={<QuranSurahPage />} />
            <Route path="/tools" element={<ToolsIndexPage />} />
            <Route path="/tools/prayer-times" element={<PrayerTimesPage />} />
            <Route path="/tools/qibla" element={<QiblaPage />} />
            <Route path="/tools/hijri-converter" element={<HijriConverterPage />} />
            <Route path="/tools/zakat-calculator" element={<ZakatCalculatorPage />} />
            <Route path="/tools/duas" element={<DuaLibraryPage />} />
            <Route path="/tools/tasbih-counter" element={<TasbihPage />} />
            <Route path="/tools/99-names-of-allah" element={<NamesOfAllahPage />} />
            <Route path="/tools/quran-verse-search" element={<VerseSearchPage />} />
            <Route path="/tools/ramadan-countdown" element={<RamadanCountdownPage />} />
            <Route path="/tools/daily-hadith" element={<DailyHadithPage />} />
            <Route path="/tools/arabic-learning" element={<ArabicLearningPage />} />
            <Route path="/tools/tajweed" element={<TajweedLabPage />} />
            <Route path="/tools/islamic-quiz" element={<QuizPage />} />
            <Route path="/tools/hifz-tracker" element={<HifzTrackerPage />} />
            <Route path="/tools/hifz-planner" element={<HifzPlannerPage />} />
            <Route path="/tools/worksheets" element={<WorksheetGeneratorPage />} />
            <Route path="/videos/:videoId" element={<VideoDetailPage />} />
            <Route path="/articles/:id" element={<ArticleDetailPage />} />
            <Route path="/progress" element={<StudentProgressPage />} />
            <Route path="/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/start" element={<StartLearningPage />} />
            <Route path="/start-learning" element={<Navigate to="/start" replace />} />
            <Route path="/parent" element={<ParentDashboard />} />
            <Route path="/store" element={<KnowledgeStoreHome />} />
            <Route path="/store/category/:categoryId" element={<KnowledgeStoreCategory />} />
            <Route path="/store/product/:productId" element={<KnowledgeStoreProduct />} />
            <Route path="/store/dashboard" element={<KnowledgeStoreDashboard />} />
            <Route path="/meetings" element={<MeetingsHubPage />} />
            <Route path="/class/:sessionId" element={<InAppMeetingPage />} />
            <Route path="/meeting/:roomId" element={<InAppMeetingPage />} />
            
            {/* Arabic Learning Platform */}
            <Route path="/learn-arabic" element={<ArabicLearningPlatform />} />
            
            {/* Quran Tajweed Learning Platform */}
            <Route path="/quran-tajweed" element={<QuranTajweedPlatform />} />
            
            <Route path="/quran-translation" element={<QuranTranslationCoursePage />} />
            <Route path="/islamic-studies" element={<IslamicStudiesCoursePage />} />
            
            {/* Debug Routes */}
            <Route path="/hifz-debug/:courseId" element={<HifzDebug />} />
            
            {/* Hifz Qur'an Memorization System Routes */}
            <Route path="/hifz" element={<HifzCoursePage userRole="student" />} />
            <Route path="/hifz/teacher" element={<HifzCoursePage userRole="teacher" />} />
            <Route path="/hifz/admin" element={<HifzCoursePage userRole="admin" />} />
            <Route path="/hifz/:courseId" element={<HifzCoursePage userRole="student" />} />
            <Route path="/hifz/teacher/:courseId" element={<HifzCoursePage userRole="teacher" />} />
            <Route path="/hifz/admin/:courseId" element={<HifzCoursePage userRole="admin" />} />
            
            {/* Admin Dashboard with Layout and Nested Routes */}
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminLayout /></ProtectedRoute>}>
              <Route index element={<AdminDashboard />} />
              <Route path="copilot" element={<AICopilot />} />
              <Route path="analytics" element={<AdminAnalyticsPage />} />
              <Route path="courses/create" element={<CreateNewCourse />} />
              <Route path="courses/view/:id" element={<CourseDetails />} />
              <Route path="courses/edit/:id" element={<CreateCourse />} />
              <Route path="courses/list" element={<CourseList />} />
              <Route path="courses/lessons" element={<LessonsManager />} />
              <Route path="courses/media" element={<MediaLibrary />} />
              <Route path="courses/noorani" element={<NooraniQaidaManagement />} />
              <Route path="courses/player/:courseId" element={<AutomatedCoursePlayer />} />
              <Route path="noorani-qaida-player" element={<TeacherNooraniQaidaPage />} />
              <Route path="quran-translation-player" element={<TeacherQuranTranslationPage />} />
              <Route path="islamic-studies-player" element={<TeacherIslamicStudiesPage />} />
              {/* Students Routes */}
              <Route path="students/add" element={<AddStudent />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="students/progress" element={<ProgressRecords />} />
              <Route path="admissions" element={<AdmissionRequests />} />
              <Route path="signups" element={<SignupApprovals />} />
              {/* Teachers Routes */}
              <Route path="teachers/add" element={<AddTeacher />} />
              <Route path="teachers" element={<TeacherManagement />} />
              <Route path="teachers/schedule" element={<TeacherSchedule />} />
              {/* Academic Routes */}
              <Route path="attendance" element={<Attendance />} />
              <Route path="homework" element={<HomeworkList />} />
              <Route path="exams" element={<ExamsAndQuizzes />} />
              <Route path="results" element={<Results />} />
              {/* Finance Routes */}
              <Route path="fees" element={<FeeManagement />} />
              <Route path="fees/plans" element={<FeePlans />} />
              <Route path="fees/invoices" element={<Invoices />} />
              <Route path="fees/payments" element={<Payments />} />
              <Route path="fees/reports" element={<FinancialReports />} />
              {/* Communication Routes */}
              <Route path="announcements" element={<AnnouncementsPage />} />
              <Route path="messages" element={<Messages />} />
              {/* CMS Routes */}
              <Route path="cms/home" element={<HomePageCMS />} />
              <Route path="cms/courses" element={<CoursesPageCMS />} />
              <Route path="cms/media" element={<MediaBannersCMS />} />
              <Route path="cms/posts" element={<PostManagerCMS />} />
              {/* Features Routes */}
              <Route path="features" element={<AdminFeaturesPage />} />
              {/* Settings Routes */}
              <Route path="settings" element={<SettingsDashboard />} />
              <Route path="settings/admins" element={<AdminManagement />} />
              {/* Packages Routes */}
              <Route path="packages" element={<PricingPackages />} />
              {/* Knowledge Store */}
              <Route path="store" element={<AdminStoreDashboard />} />
              {/* Hifz System */}
              <Route path="hifz" element={<HifzCoursePage userRole="admin" />} />
              <Route path="hifz/:courseId" element={<HifzCoursePage userRole="admin" />} />
              {/* AI Center Routes */}
              <Route path="ai" element={<AICenterDashboard />} />
              <Route path="ai/tutor" element={<AITutorChat />} />
              <Route path="ai/recitation" element={<AIRecitationCoach />} />
              <Route path="ai/hifz" element={<AIHifzTracker />} />
              <Route path="ai/quiz" element={<AIQuizGenerator />} />
              <Route path="ai/quran-explainer" element={<AIQuranExplainer />} />
              <Route path="ai/learning-path" element={<AILearningPath />} />
              <Route path="ai/parent-reports" element={<AIParentReport />} />
              <Route path="ai/recommendations" element={<AIRecommendations />} />
              <Route path="ai/teacher-tools" element={<AITeacherTools />} />
            </Route>
            
            {/* Also support /admin-dashboard for backward compatibility */}
            <Route path="/admin-dashboard" element={<Navigate to="/admin" replace />} />
            
            {/* Teacher Dashboard with Layout */}
            <Route path="/teacher" element={<ProtectedRoute allowedRoles={['teacher']}><TeacherLayout /></ProtectedRoute>}>
              <Route index element={<TeacherDashboard />} />
              <Route path="courses/:courseId" element={<AutomatedCoursePlayer />} />
              <Route path="noorani-qaida-player" element={<TeacherNooraniQaidaPage />} />
              <Route path="quran-translation-player" element={<TeacherQuranTranslationPage />} />
              <Route path="islamic-studies-player" element={<TeacherIslamicStudiesPage />} />
              <Route path="students" element={<MyStudents />} />
              <Route path="attendance" element={<TeacherAttendance />} />
              <Route path="lessons" element={<Lessons />} />
              <Route path="announcements" element={<TeacherAnnouncements />} />
              {/* Hifz System */}
              <Route path="hifz" element={<HifzCoursePage userRole="teacher" />} />
              <Route path="hifz/:courseId" element={<HifzCoursePage userRole="teacher" />} />
            </Route>
            
            {/* Student Dashboard with Layout */}
            <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><StudentLayout /></ProtectedRoute>}>
              <Route index element={<StudentDashboard />} />
              <Route path="courses/:courseId" element={<AutomatedCoursePlayer />} />
              <Route path="progress" element={<StudentProgress />} />
              <Route path="attendance" element={<StudentAttendance />} />
              <Route path="fees" element={<StudentFees />} />
              <Route path="announcements" element={<StudentAnnouncements />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="noorani-qaida-player" element={<StudentNooraniQaidaPage />} />
              <Route path="quran-translation-player" element={<StudentQuranTranslationPage />} />
              <Route path="islamic-studies-player" element={<StudentIslamicStudiesPage />} />
              {/* Hifz System */}
              <Route path="hifz" element={<HifzCoursePage userRole="student" />} />
              <Route path="hifz/:courseId" element={<HifzCoursePage userRole="student" />} />
            </Route>
            
            <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </React.Suspense>
          </ErrorBoundary>
          </SettingsProvider>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;


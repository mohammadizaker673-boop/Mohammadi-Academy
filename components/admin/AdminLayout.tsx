import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { TRANSLATIONS } from '../../constants';
import LanguageSelector from '../LanguageSelector';
import ThemeToggle from '../ThemeToggle';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../services/firebase';
import {
  Users,
  GraduationCap,
  Calendar,
  DollarSign,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  UserCircle,
  UserPlus,
  BookOpen,
  ClipboardList,
  FileText,
  CreditCard,
  MessageSquare,
  Globe,
  Settings,
  ChevronDown,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Database,
  BarChart3,
  Sparkles,
  Home
} from 'lucide-react';

// Academy brand tokens (same obsidian / gold as the new brand system).
const NAVY = '#071A16';
const GOLD = '#C89B3C';
const GOLD_SOFT = '#E5B85B';

const AdminLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { language } = useLanguage();
  const t = TRANSLATIONS[language];
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['courses', 'students', 'teachers']);
  const [unreadCounts, setUnreadCounts] = useState({ announcements: 0, messages: 0 });

  useEffect(() => {
    fetchUnreadCounts();
    const interval = setInterval(fetchUnreadCounts, 60000);
    return () => clearInterval(interval);
  }, []);

  const fetchUnreadCounts = async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const [announcementsSnap, messagesSnap] = await Promise.all([
        getDocs(collection(db, 'announcements')),
        getDocs(collection(db, 'messages'))
      ]);

      const recentAnnouncements = announcementsSnap.docs.filter(
        doc => new Date(doc.data().createdAt) >= thirtyDaysAgo
      );
      const recentMessages = messagesSnap.docs.filter(
        doc => new Date(doc.data().createdAt || doc.data().sentAt) >= thirtyDaysAgo
      );

      setUnreadCounts({
        announcements: recentAnnouncements.length,
        messages: recentMessages.length
      });
    } catch (error) {
      console.error('Error fetching unread counts:', error);
    }
  };

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev =>
      prev.includes(menu) ? prev.filter(m => m !== menu) : [...prev, menu]
    );
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const navStructure = [
    { path: '/admin', icon: LayoutDashboard, label: t.dashboard.admin.dashboard, exact: true },
    { path: '/admin/ai', icon: Sparkles, label: 'AI Center', exact: false },
    { path: '/admin/copilot', icon: MessageSquare, label: 'AI Copilot', exact: false },
    { path: '/admin/analytics', icon: BarChart3, label: 'Analytics', exact: false },
    {
      id: 'courses',
      label: t.dashboard.admin.courses,
      icon: BookOpen,
      children: [
        { path: '/admin/courses/create', label: t.dashboard.admin.createCourse },
        { path: '/admin/courses/list', label: t.dashboard.admin.editCourses },
        { path: '/admin/courses/lessons', label: t.dashboard.admin.lessonsManager },
        { path: '/admin/courses/media', label: t.dashboard.admin.mediaLibrary },
        { path: '/admin/courses/noorani', label: 'Noorani Qaida Course' },
      ]
    },
    {
      id: 'students',
      label: t.dashboard.admin.students,
      icon: Users,
      children: [
        { path: '/admin/students/add', label: t.dashboard.admin.addStudent },
        { path: '/admin/students', label: t.dashboard.admin.allStudents },
        { path: '/admin/students/progress', label: t.dashboard.admin.progressRecords },
        { path: '/admin/admissions', label: t.dashboard.admin.admissions },
        { path: '/admin/signups', label: 'Signup Approvals' },
      ]
    },
    {
      id: 'teachers',
      label: t.dashboard.admin.teachers,
      icon: GraduationCap,
      children: [
        { path: '/admin/teachers/add', label: t.dashboard.admin.addTeacher },
        { path: '/admin/teachers', label: t.dashboard.admin.teacherList },
        { path: '/admin/teachers/schedule', label: t.dashboard.admin.schedule },
      ]
    },
    {
      id: 'academic',
      label: t.dashboard.admin.academic,
      icon: ClipboardList,
      children: [
        { path: '/admin/attendance', label: t.dashboard.admin.attendance },
        { path: '/admin/homework', label: t.dashboard.admin.homework },
        { path: '/admin/exams', label: t.dashboard.admin.exams },
        { path: '/admin/results', label: t.dashboard.admin.results },
      ]
    },
    {
      id: 'finance',
      label: t.dashboard.admin.finance,
      icon: DollarSign,
      children: [
        { path: '/admin/fees', label: t.dashboard.admin.feeRecords },
        { path: '/admin/fees/plans', label: t.dashboard.admin.feePlans },
        { path: '/admin/fees/invoices', label: t.dashboard.admin.invoices },
        { path: '/admin/fees/payments', label: t.dashboard.admin.payments },
        { path: '/admin/fees/reports', label: t.dashboard.admin.reports },
      ]
    },
    {
      id: 'communication',
      label: t.dashboard.admin.communication,
      icon: MessageSquare,
      children: [
        { path: '/admin/announcements', label: t.dashboard.admin.announcements },
        { path: '/admin/messages', label: t.dashboard.admin.messages },
      ]
    },
    {
      id: 'website',
      label: t.dashboard.admin.website,
      icon: Globe,
      children: [
        { path: '/admin/cms/home', label: t.dashboard.admin.homePage },
        { path: '/admin/packages', label: t.dashboard.admin.pricingPackages },
        { path: '/admin/cms/courses', label: t.dashboard.admin.coursesPage },
        { path: '/admin/cms/media', label: t.dashboard.admin.mediaBanners },
        { path: '/admin/cms/posts', label: 'Post Manager' },
        { path: '/admin/features', label: t.features.title },
      ]
    },
    {
      id: 'settings',
      label: t.dashboard.admin.settings,
      icon: Settings,
      children: [
        { path: '/admin/settings', label: t.dashboard.admin.systemSettings },
        { path: '/admin/settings/admins', label: t.dashboard.admin.adminManagement },
        { path: '/admin/settings/seed-data', label: t.dashboard.admin.seedDatabase },
      ]
    },
  ];

  const isActive = (path: string, exact?: boolean) => {
    if (exact) {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  // Top-level links (Overview) vs collapsible groups (Manage).
  const overviewItems = navStructure.filter((item) => !('children' in item));
  const manageGroups = navStructure.filter((item) => 'children' in item);
  const initials = (user?.displayName || 'Admin')
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  // Shared item shells — gold is the active accent, never a rainbow gradient.
  const linkBase =
    'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all duration-200';
  const linkActive = 'bg-[#C89B3C]/15 text-[#E5B85B]';
  const linkIdle = 'text-slate-300 hover:bg-white/5 hover:text-white';
  const goldBar = (
    <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-[#C89B3C]" />
  );

  const renderChild = (child: { path: string; label: string }) => {
    const active =
      location.pathname === child.path || location.pathname.startsWith(child.path + '/');
    const showBadge =
      (child.label === t.dashboard.admin.announcements && unreadCounts.announcements > 0) ||
      (child.label === t.dashboard.admin.messages && unreadCounts.messages > 0);
    const badgeCount =
      child.label === t.dashboard.admin.announcements
        ? unreadCounts.announcements
        : unreadCounts.messages;
    return (
      <Link
        key={child.path}
        to={child.path}
        title={child.label}
        className={`group flex items-center justify-between gap-2 rounded-md px-3 py-2 text-[13px] font-medium transition-all ${
          active ? 'bg-[#C89B3C]/10 text-[#E5B85B]' : 'text-slate-400 hover:bg-white/5 hover:text-white'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <span
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${active ? 'bg-[#C89B3C]' : 'bg-slate-600 group-hover:bg-slate-400'}`}
          />
          <span className="truncate">{child.label}</span>
        </span>
        {showBadge && (
          <span className="shrink-0 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-bold leading-none text-white">
            {badgeCount > 99 ? '99+' : badgeCount}
          </span>
        )}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[#050a12]">
      {/* Top Header */}
      <header className="fixed top-0 right-0 left-0 h-16 bg-black/60 backdrop-blur-2xl border-b border-white/5 z-40 flex items-center justify-end gap-3 pr-8">
        <ThemeToggle />
        <LanguageSelector />
      </header>

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 flex flex-col border-r border-[#C89B3C]/20 bg-[#071A16] transition-all duration-300 ${
          sidebarOpen ? 'w-72' : 'w-[76px]'
        }`}
        style={{ marginTop: '64px', height: 'calc(100vh - 64px)' }}
      >
        {/* Brand */}
        <div
          className={`flex border-b border-white/10 ${
            sidebarOpen
              ? 'flex-row items-center justify-between px-5 py-4'
              : 'flex-col items-center gap-2 px-2 py-4'
          }`}
        >
          <Link to="/admin" className="flex min-w-0 items-center gap-3" title="Mohammadi Academy — Admin Portal">
            <img
              src="/academy-logo.svg"
              alt="Mohammadi Academy"
              className="h-11 w-11 shrink-0 rounded-full ring-1 ring-[#C89B3C]/50"
            />
            {sidebarOpen && (
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13px] font-bold tracking-[0.14em] text-white">
                  MOHAMMADI ACADEMY
                </span>
                <span className="mt-1 block text-[10px] font-semibold tracking-[0.32em] text-[#C89B3C]">
                  ADMIN PORTAL
                </span>
              </span>
            )}
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? 'Collapse menu' : 'Expand menu'}
            className="shrink-0 rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/10 hover:text-[#C89B3C]"
          >
            {sidebarOpen ? <ChevronsLeft size={18} /> : <ChevronsRight size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav
          className={`flex-1 space-y-1 overflow-y-auto px-3 py-4 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/10`}
        >
          {sidebarOpen && (
            <p className="px-3 pb-2 text-[10px] font-bold tracking-[0.28em] text-[#C89B3C]/70">
              OVERVIEW
            </p>
          )}
          {overviewItems.map((item: any) => {
            const Icon = item.icon;
            const active = item.exact
              ? location.pathname === item.path
              : location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                title={item.label}
                className={`${linkBase} ${active ? linkActive : linkIdle} ${
                  sidebarOpen ? '' : 'justify-center px-0'
                }`}
              >
                {active && goldBar}
                <Icon size={19} className={`shrink-0 ${active ? 'text-[#C89B3C]' : 'text-slate-400 group-hover:text-white'}`} />
                {sidebarOpen && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}

          {sidebarOpen && (
            <p className="px-3 pb-2 pt-5 text-[10px] font-bold tracking-[0.28em] text-[#C89B3C]/70">
              MANAGE
            </p>
          )}
          {!sidebarOpen && <div className="mx-2 my-4 border-t border-white/10" />}

          {manageGroups.map((item: any) => {
            const Icon = item.icon;
            const isExpanded = expandedMenus.includes(item.id);
            const hasActiveChild = item.children.some((child: any) =>
              location.pathname.startsWith(child.path)
            );
            return (
              <div key={item.id}>
                <button
                  onClick={() => {
                    if (!sidebarOpen) {
                      setSidebarOpen(true);
                      if (!isExpanded) toggleMenu(item.id);
                    } else {
                      toggleMenu(item.id);
                    }
                  }}
                  title={item.label}
                  className={`${linkBase} w-full ${
                    hasActiveChild ? 'bg-white/5 text-white' : linkIdle
                  } ${sidebarOpen ? 'justify-between' : 'justify-center px-0'}`}
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                        hasActiveChild || isExpanded
                          ? 'bg-[#C89B3C]/15 text-[#C89B3C]'
                          : 'bg-white/5 text-slate-300 group-hover:bg-white/10 group-hover:text-white'
                      }`}
                    >
                      <Icon size={18} />
                    </span>
                    {sidebarOpen && <span className="truncate">{item.label}</span>}
                  </span>
                  {sidebarOpen && (
                    <ChevronDown
                      size={16}
                      className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                        isExpanded ? 'rotate-180 text-[#C89B3C]' : ''
                      }`}
                    />
                  )}
                </button>

                {isExpanded && sidebarOpen && (
                  <div className="mb-1 ml-[26px] mt-1 space-y-0.5 border-l border-white/10 pl-3">
                    {item.children.map(renderChild)}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User + actions */}
        <div className="border-t border-white/10 p-3">
          <div
            className={`flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 ${
              sidebarOpen ? 'p-3' : 'justify-center p-2'
            }`}
            title={sidebarOpen ? undefined : `${user?.displayName || 'Admin'} — ${user?.email || ''}`}
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C89B3C] text-sm font-bold text-[#071A16]">
              {initials}
            </span>
            {sidebarOpen && (
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate text-sm font-bold text-white">
                  {user?.displayName || 'Admin'}
                </span>
                <span className="block truncate text-xs text-slate-400">{user?.email}</span>
                <span className="mt-0.5 block text-[10px] font-bold tracking-[0.22em] text-[#C89B3C]">
                  ADMINISTRATOR
                </span>
              </span>
            )}
          </div>

          <div className={`mt-2 space-y-1 ${sidebarOpen ? '' : 'flex flex-col items-center'}`}>
            <Link
              to="/"
              title="Visit Homepage"
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-300 transition-all hover:bg-white/5 hover:text-white ${
                sidebarOpen ? '' : 'justify-center px-0 w-10'
              }`}
            >
              <Home size={18} className="shrink-0" />
              {sidebarOpen && <span>Visit Homepage</span>}
            </Link>
            <button
              onClick={handleLogout}
              title={t.dashboard.admin.logout}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-300 transition-all hover:bg-red-500/10 hover:text-red-400 ${
                sidebarOpen ? '' : 'justify-center px-0'
              }`}
            >
              <LogOut size={18} className="shrink-0" />
              {sidebarOpen && <span>{t.dashboard.admin.logout}</span>}
            </button>
          </div>

          {sidebarOpen && (
            <p className="mt-3 text-center text-[10px] tracking-[0.18em] text-slate-500">
              LEARN · REFLECT · GROW
            </p>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`transition-all duration-300 ${
          sidebarOpen ? 'ml-72' : 'ml-[76px]'
        }`}
        style={{ marginTop: '64px', minHeight: 'calc(100vh - 64px)' }}
      >
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;

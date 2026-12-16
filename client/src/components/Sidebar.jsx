import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Award, BarChart3, BookOpen, Building2, CalendarCheck, CreditCard, GraduationCap, LayoutDashboard,
  LogOut, Settings, UserPlus, UserRound, Users, X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const exact = (to) => (p) => p === to;
const starts = (to) => (p) => p.startsWith(to);

const NAV = {
  admin: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: exact('/') },
    { to: '/students', label: 'Students', icon: Users, match: (p) => p.startsWith('/students') && p !== '/students/new' },
    { to: '/students/new', label: 'Add Student', icon: UserPlus, match: exact('/students/new') },
    { to: '/teachers', label: 'Teachers', icon: GraduationCap, match: starts('/teachers') },
    { to: '/subjects', label: 'Subjects', icon: BookOpen, match: starts('/subjects') },
    { to: '/departments', label: 'Departments', icon: Building2, match: starts('/departments') },
    { to: '/attendance', label: 'Attendance', icon: CalendarCheck, match: starts('/attendance') },
    { to: '/marks', label: 'Marks', icon: Award, match: starts('/marks') },
    { to: '/id-cards', label: 'ID Cards', icon: CreditCard, match: starts('/id-cards') },
    { to: '/analytics', label: 'Reports', icon: BarChart3, match: starts('/analytics') },
    { to: '/settings', label: 'Settings', icon: Settings, match: starts('/settings') },
  ],
  teacher: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: exact('/') },
    { to: '/attendance', label: 'Attendance', icon: CalendarCheck, match: starts('/attendance') },
    { to: '/marks', label: 'Marks', icon: Award, match: starts('/marks') },
    { to: '/settings', label: 'Settings', icon: Settings, match: starts('/settings') },
  ],
  student: [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard, match: exact('/') },
    { to: '/profile', label: 'My Profile', icon: UserRound, match: starts('/profile') },
    { to: '/attendance', label: 'Attendance', icon: CalendarCheck, match: starts('/attendance') },
    { to: '/marks', label: 'Marks', icon: Award, match: starts('/marks') },
    { to: '/id-card', label: 'ID Card', icon: CreditCard, match: starts('/id-card') },
    { to: '/settings', label: 'Settings', icon: Settings, match: starts('/settings') },
  ],
};

const SUBTITLE = { admin: 'Administrator', teacher: 'Teacher', student: 'Student' };

export default function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const hide = collapsed ? 'lg:hidden' : '';
  const items = NAV[user.role] || [];

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out');
    navigate('/login', { replace: true });
  };

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-slate-950/50 lg:hidden" onClick={onCloseMobile} />}
      <aside
        className={`fixed inset-y-3 left-3 z-40 flex w-72 flex-col overflow-hidden rounded-3xl p-4 text-white transition-all duration-200 sm:inset-y-4 sm:left-4 lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)] lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-[115%]'} ${collapsed ? 'lg:w-[5.5rem]' : 'lg:w-72'}`}
        style={{ background: 'linear-gradient(170deg, var(--grad-to) -30%, var(--grad-from) 70%)', boxShadow: '0 24px 48px -20px rgb(var(--primary-rgb) / .65)' }}
        aria-label="Main navigation"
      >
        {/* soft decorative glow */}
        <div className="pointer-events-none absolute -bottom-24 -right-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

        <div className={`relative flex items-center gap-3 px-1 pb-5 pt-1 ${collapsed ? 'lg:justify-center' : ''}`}>
          <Logo variant="glass" size={44} />
          <div className={`min-w-0 flex-1 ${hide}`}>
            <p className="text-lg font-extrabold leading-tight">EduSphere</p>
            <p className="text-xs font-medium text-white/70">{SUBTITLE[user.role]} portal</p>
          </div>
          <button className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 lg:hidden" onClick={onCloseMobile} aria-label="Close menu"><X className="h-4 w-4" /></button>
        </div>

        <nav className="relative flex-1 space-y-1 overflow-y-auto pr-0.5">
          {items.map(({ to, label, icon: Icon, match }) => {
            const active = match(pathname);
            return (
              <NavLink
                key={to} to={to} onClick={onCloseMobile} title={collapsed ? label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`side-link ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className={hide}>{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button onClick={handleLogout} title={collapsed ? 'Logout' : undefined}
          className={`side-link relative mt-3 border-t border-white/15 pt-3 ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}>
          <LogOut className="h-5 w-5 shrink-0" />
          <span className={hide}>Logout</span>
        </button>
      </aside>
    </>
  );
}

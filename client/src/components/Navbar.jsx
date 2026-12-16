import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Bell, ChevronDown, ChevronRight, LogOut, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings, UserPlus } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import PaletteSwitch from './PaletteSwitch';
import Avatar from './Avatar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getRecentStudents } from '../services/dashboardService';
import useClickOutside from '../hooks/useClickOutside';
import { getRouteMeta } from '../utils/routeMeta';
import { formatDate } from '../utils/format';

export default function Navbar({ collapsed, onToggleCollapse, onOpenMobile }) {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isAdmin = user.role === 'admin';
  const toast = useToast();
  const { title, crumbs } = getRouteMeta(pathname, user.role);

  const [query, setQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [recent, setRecent] = useState([]);
  const bellRef = useRef(null);
  const menuRef = useRef(null);
  useClickOutside(bellRef, () => setBellOpen(false));
  useClickOutside(menuRef, () => setMenuOpen(false));

  // Keep the search box in sync with ?search= on the Students page
  useEffect(() => { setQuery(pathname === '/students' ? params.get('search') || '' : ''); }, [pathname, params]);

  const openBell = async () => {
    const next = !bellOpen;
    setBellOpen(next);
    setMenuOpen(false);
    if (next) { try { setRecent(await getRecentStudents(5)); } catch (e) { setRecent([]); } }
  };

  const search = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/students?search=${encodeURIComponent(q)}` : '/students');
  };

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out');
    navigate('/login', { replace: true });
  };

  return (
    <header className="card sticky top-3 z-20 mb-6 px-4 py-3 sm:top-4">
      <div className="flex items-center gap-3">
        <button className="icon-btn lg:hidden" onClick={onOpenMobile} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <button className="icon-btn hidden lg:inline-flex" onClick={onToggleCollapse} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
          {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </button>

        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-extrabold leading-tight sm:text-xl">{title}</h1>
          <nav aria-label="Breadcrumb" className="hidden items-center gap-1 text-xs text-muted sm:flex">
            {crumbs.map((c, i) => (
              <span key={c.label + i} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="h-3 w-3" />}
                {c.to ? <Link to={c.to} className="hover:text-ink">{c.label}</Link> : <span className="text-ink">{c.label}</span>}
              </span>
            ))}
          </nav>
        </div>

        {isAdmin && <form onSubmit={search} className="relative hidden w-64 md:block xl:w-80" role="search">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} className="input !rounded-full pl-10" placeholder="Search students…" aria-label="Search students" />
        </form>}

        {isAdmin && <div className="relative" ref={bellRef}>
          <button className="icon-btn relative" onClick={openBell} aria-label="Notifications" aria-expanded={bellOpen}>
            <Bell className="h-5 w-5" />
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-brand-accent ring-2 ring-[var(--card-strong)]" />
          </button>
          {bellOpen && (
            <div className="card absolute right-0 mt-2 w-80 max-w-[85vw] animate-modalIn p-3" style={{ background: 'var(--card-strong)' }}>
              <p className="px-2 pb-2 text-sm font-bold">Recently added students</p>
              {recent.length === 0 && <p className="px-2 py-4 text-sm text-muted">No new students yet.</p>}
              {recent.map((s) => (
                <Link key={s.id} to={`/students/${s.id}`} onClick={() => setBellOpen(false)} className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-[var(--hover)]">
                  <Avatar name={s.full_name} src={s.profile_photo} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{s.full_name}</span>
                    <span className="block truncate text-xs text-muted">{s.department_name} · {formatDate(s.created_at)}</span>
                  </span>
                </Link>
              ))}
              <Link to="/students/new" onClick={() => setBellOpen(false)} className="btn-ghost mt-2 w-full !py-2 text-xs"><UserPlus className="h-4 w-4" /> Add a student</Link>
            </div>
          )}
        </div>}

        <div className="hidden sm:block"><PaletteSwitch /></div>
        <ThemeToggle />

        <div className="relative" ref={menuRef}>
          <button onClick={() => { setMenuOpen((o) => !o); setBellOpen(false); }} className="flex items-center gap-2 rounded-xl p-1 transition hover:bg-[var(--hover)]" aria-label="Account menu" aria-expanded={menuOpen}>
            <Avatar name={user.name} src={user.profile_photo} size={38} />
            <span className="hidden max-w-[8rem] truncate pr-1 text-sm font-bold lg:block">{user.name.split(' ')[0]}</span>
            <ChevronDown className="mr-1 hidden h-4 w-4 text-muted lg:block" />
          </button>
          {menuOpen && (
            <div className="card absolute right-0 mt-2 w-60 animate-modalIn p-2" style={{ background: 'var(--card-strong)' }}>
              <div className="px-3 py-2">
                <p className="truncate text-sm font-bold">{user.name}</p>
                <p className="truncate text-xs text-muted">{user.email}</p>
              </div>
              <hr style={{ borderColor: 'var(--border)' }} className="my-1" />
              <div className="px-3 py-2 sm:hidden"><p className="mb-1.5 text-xs font-semibold text-muted">Colour theme</p><PaletteSwitch /></div>
              <Link to="/settings" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium hover:bg-[var(--hover)]"><Settings className="h-4 w-4" /> Settings</Link>
              <button onClick={handleLogout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-500/10"><LogOut className="h-4 w-4" /> Logout</button>
            </div>
          )}
        </div>
      </div>

      {isAdmin && <form onSubmit={search} className="relative mt-3 md:hidden" role="search">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} className="input !rounded-full pl-10" placeholder="Search students…" aria-label="Search students" />
      </form>}
    </header>
  );
}

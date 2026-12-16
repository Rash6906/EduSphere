import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, LogIn } from 'lucide-react';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import PaletteSwitch from '../components/PaletteSwitch';
import HeroArt from '../components/HeroArt';
import { CapIcon } from '../components/Logo';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { INSTITUTION } from '../config';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLES = [
  { id: 'admin', label: 'Admin', hint: 'Manage students, teachers and records' },
  { id: 'teacher', label: 'Teacher', hint: 'Take attendance and enter marks' },
  { id: 'student', label: 'Student', hint: 'See your own attendance, marks and ID card' },
];

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [role, setRole] = useState('admin');
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); setServerError(''); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.email.trim()) er.email = 'Email is required';
    else if (!EMAIL.test(form.email.trim())) er.email = 'Enter a valid email address';
    if (!form.password) er.password = 'Password is required';
    setErrors(er);
    if (Object.keys(er).length) return;

    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password, role);
      toast.success(`Welcome, ${user.name}`);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err, 'Sign in failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-3 sm:p-6">
      <div className="absolute right-4 top-4 z-10 flex items-center gap-2"><PaletteSwitch /><ThemeToggle /></div>

      <div className="card grid w-full max-w-5xl animate-pageIn overflow-hidden !rounded-3xl lg:grid-cols-[1.05fr_1fr]">
        {/* brand panel */}
        <aside className="relative hidden flex-col justify-between overflow-hidden p-10 text-white lg:flex" style={{ background: 'linear-gradient(160deg, var(--grad-to) -20%, var(--grad-from) 80%)' }}>
          <div className="pointer-events-none absolute -bottom-28 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ background: 'rgba(255,255,255,.18)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.28)' }}><CapIcon size={28} /></span>
            <div><p className="text-xl font-extrabold leading-tight">EduSphere</p><p className="text-xs font-medium text-white/70">Student Management</p></div>
          </div>
          <div className="relative">
            <h2 className="text-3xl font-extrabold leading-tight">Learn. Grow.<br />Achieve.</h2>
            <p className="mt-3 max-w-xs text-sm font-medium text-white/75">Students, attendance, marks and ID cards for {INSTITUTION.name}, all in one place.</p>
          </div>
          <HeroArt className="relative -mb-4 -mr-6 ml-auto w-[88%] max-w-sm" />
        </aside>

        {/* form */}
        <div className="p-7 sm:p-10">
          <div className="mb-7 flex items-center gap-3 lg:hidden">
            <Logo size={44} />
            <div><h1 className="text-xl font-extrabold leading-tight">EduSphere</h1><p className="text-xs text-muted">{INSTITUTION.name}</p></div>
          </div>
          <h1 className="text-2xl font-extrabold">Welcome back</h1>
          <p className="mb-6 mt-1 text-sm text-muted">Sign in to continue to {INSTITUTION.name}.</p>

        <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl p-1" style={{ background: 'var(--hover)' }} role="tablist" aria-label="Sign in as">
          {ROLES.map((r) => (
            <button key={r.id} type="button" role="tab" aria-selected={role === r.id} onClick={() => { setRole(r.id); setServerError(''); }}
              className={`rounded-lg py-2 text-sm font-bold transition ${role === r.id ? 'text-ink shadow-sm' : 'text-muted hover:text-ink'}`}
              style={role === r.id ? { background: 'var(--card)' } : undefined}>
              {r.label}
            </button>
          ))}
        </div>
        <p className="mb-5 text-sm font-medium text-muted">{ROLES.find((r) => r.id === role).hint}</p>

        <form onSubmit={submit} noValidate className="space-y-5">
          {serverError && <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-600">{serverError}</div>}

          <div>
            <label htmlFor="email" className="label">Email address</label>
            <input id="email" type="email" autoComplete="email" value={form.email} onChange={set('email')} className={`input ${errors.email ? 'input-error' : ''}`} placeholder={role === 'admin' ? 'admin@edusphere.local' : `your ${role} email`} />
            {errors.email && <p className="error-text" role="alert">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="label">Password</label>
            <div className="relative">
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={set('password')} className={`input pr-11 ${errors.password ? 'input-error' : ''}`} placeholder="Enter your password" />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="error-text" role="alert">{errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} {loading ? 'Signing in…' : 'Sign in'}
          </button>
          {role !== 'admin' && <p className="text-center text-xs text-muted">Forgot your password? Ask the administrator to reset it.</p>}
        </form>
        </div>
      </div>
    </div>
  );
}

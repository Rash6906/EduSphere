import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, LogOut, Moon, Sun } from 'lucide-react';
import Avatar from '../components/Avatar';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { changePassword } from '../services/authService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { formatDate } from '../utils/format';

const ROLE_LABEL = { admin: 'Administrator', teacher: 'Teacher', student: 'Student' };

export default function Settings() {
  const { user, logout } = useAuth();
  const { theme, setTheme, palette, setPalette } = useTheme();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!form.currentPassword) er.currentPassword = 'Enter your current password';
    if (form.newPassword.length < 8) er.newPassword = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(form.newPassword) || !/\d/.test(form.newPassword)) er.newPassword = 'Include at least one letter and one number';
    if (form.confirm !== form.newPassword) er.confirm = 'Passwords do not match';
    setErrors(er);
    if (Object.keys(er).length) return;

    setSaving(true);
    try {
      await changePassword(form.currentPassword, form.newPassword);
      toast.success('Password updated');
      setForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err, 'Could not update the password'));
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => { await logout(); toast.info('You have been signed out'); navigate('/login', { replace: true }); };
  const rows = [
    ['Role', ROLE_LABEL[user.role]],
    user.student_id && ['Student ID', user.student_id],
    user.teacher_id && ['Teacher ID', user.teacher_id],
    ['Account created', formatDate(user.created_at)],
  ].filter(Boolean);

  return (
    <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2">
      <section className="card p-6">
        <h3 className="section-title">Your account</h3>
        <div className="mt-5 flex items-center gap-4">
          <Avatar name={user.name} src={user.profile_photo} size={72} />
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{user.name}</p>
            <p className="truncate text-sm text-muted">{user.email}</p>
          </div>
        </div>
        <dl className="mt-5 space-y-2 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between rounded-lg p-3" style={{ background: 'var(--hover)' }}><dt className="text-muted">{k}</dt><dd className="font-semibold">{v}</dd></div>
          ))}
        </dl>
        <button className="btn-ghost mt-6 !text-rose-600" onClick={handleLogout}><LogOut className="h-4 w-4" /> Logout</button>
      </section>

      <section className="card p-6">
        <h3 className="section-title">Appearance</h3>
        <p className="mt-1 text-sm text-muted">Saved in this browser only.</p>

        <p className="label mt-5">Colour theme</p>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Colour theme">
          {[{ id: 'purple', label: 'Purple gradient', from: '#7c52e6', to: '#f06ab0' }, { id: 'blue', label: 'Fresh blue', from: '#2477e6', to: '#19c3b1' }].map(({ id, label, from, to }) => (
            <button key={id} role="radio" aria-checked={palette === id} onClick={() => setPalette(id)}
              className="flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm font-bold transition hover:bg-[var(--hover)]"
              style={palette === id ? { borderColor: 'var(--primary)', background: 'var(--primary-soft)' } : { borderColor: 'var(--border)' }}>
              <span className="h-6 w-6 rounded-full" style={{ background: `linear-gradient(135deg, ${from}, ${to})` }} /> {label}
            </button>
          ))}
        </div>

        <p className="label mt-5">Mode</p>
        <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Mode">
          {[{ id: 'light', label: 'Light', icon: Sun }, { id: 'dark', label: 'Dark', icon: Moon }].map(({ id, label, icon: Icon }) => (
            <button key={id} role="radio" aria-checked={theme === id} onClick={() => setTheme(id)}
              className="flex items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-bold transition hover:bg-[var(--hover)]"
              style={theme === id ? { borderColor: 'var(--primary)', background: 'var(--primary-soft)', color: 'var(--primary)' } : { borderColor: 'var(--border)' }}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6 lg:col-span-2">
        <h3 className="section-title">Change password</h3>
        <form onSubmit={submit} noValidate className="mt-5 grid gap-5 sm:grid-cols-3">
          {[['currentPassword', 'Current password', 'current-password'], ['newPassword', 'New password', 'new-password'], ['confirm', 'Confirm new password', 'new-password']].map(([k, label, ac]) => (
            <div key={k}>
              <label htmlFor={k} className="label">{label}</label>
              <input id={k} type="password" autoComplete={ac} value={form[k]} onChange={set(k)} className={`input ${errors[k] ? 'input-error' : ''}`} />
              {errors[k] && <p className="error-text" role="alert">{errors[k]}</p>}
            </div>
          ))}
          <div className="sm:col-span-3">
            <p className="mb-4 text-xs text-muted">At least 8 characters, with a letter and a number.</p>
            <button type="submit" className="btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Update password</button>
          </div>
        </form>
      </section>
    </div>
  );
}

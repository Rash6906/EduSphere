import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import StatusBadge from '../components/StatusBadge';
import CredentialsModal from '../components/CredentialsModal';
import { createTeacher, deleteTeacher, getTeachers, resetTeacherPassword, updateTeacher } from '../services/staffService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY = { full_name: '', email: '', phone: '', department_id: '', designation: '', status: 'Active' };

export default function Teachers() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [creds, setCreds] = useState(null);

  const load = () => getTeachers().then(setItems).catch((e) => toast.error(getErrorMessage(e, 'Could not load teachers'))).finally(() => setLoading(false));
  useEffect(() => { load(); getDepartments().then(setDepartments).catch(() => {}); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => { setForm({ ...EMPTY, department_id: departments[0]?.id || '' }); setErrors({}); setEditing({}); };
  const openEdit = (t) => { setForm({ full_name: t.full_name, email: t.email, phone: t.phone, department_id: t.department_id, designation: t.designation || '', status: t.status }); setErrors({}); setEditing(t); };
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.full_name.trim().length < 2) er.full_name = 'Enter the full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) er.email = 'Enter a valid email address';
    if (!/^\+?[0-9\s\-()]{7,15}$/.test(form.phone.trim())) er.phone = 'Enter a valid phone number';
    if (!form.department_id) er.department_id = 'Select a department';
    setErrors(er);
    if (Object.keys(er).length) return;

    setSaving(true);
    try {
      if (editing.id) {
        await updateTeacher(editing.id, form);
        toast.success('Teacher updated');
      } else {
        const res = await createTeacher(form);
        toast.success(`${res.data.full_name} was added`);
        setCreds({ who: res.data.full_name, email: res.data.email, password: res.temporary_password, title: 'Teacher login created' });
      }
      setEditing(null);
      load();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err, 'Could not save the teacher'));
    } finally {
      setSaving(false);
    }
  };

  const reset = async (t) => {
    try {
      const r = await resetTeacherPassword(t.id);
      setCreds({ who: t.full_name, email: r.email, password: r.temporary_password, title: 'Password reset' });
    } catch (err) { toast.error(getErrorMessage(err, 'Could not reset the password')); }
  };

  const remove = async () => {
    setDeleting(true);
    try { await deleteTeacher(toDelete.id); toast.success('Teacher deleted'); setToDelete(null); load(); }
    catch (err) { toast.error(getErrorMessage(err, 'Could not delete the teacher')); setToDelete(null); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{loading ? 'Loading…' : `${items.length} teachers`}</p>
        <button className="btn-primary" onClick={openNew} disabled={!departments.length}><Plus className="h-4 w-4" /> Add Teacher</button>
      </div>
      {!departments.length && !loading && <p className="card p-4 text-sm text-muted">Create a department first, then you can add teachers.</p>}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead><tr>{['Teacher ID', 'Name', 'Email', 'Phone', 'Department', 'Subjects', 'Status', 'Actions'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>
              {loading && Array.from({ length: 4 }).map((_, i) => <tr key={i} className="row">{Array.from({ length: 8 }).map((__, j) => <td key={j} className="td"><div className="skeleton h-5 w-20" /></td>)}</tr>)}
              {items.map((t) => (
                <tr key={t.id} className="row">
                  <td className="td font-semibold text-brand">{t.teacher_id}</td>
                  <td className="td"><span className="font-semibold">{t.full_name}</span>{t.designation && <span className="block text-xs text-muted">{t.designation}</span>}</td>
                  <td className="td text-muted">{t.email}</td>
                  <td className="td text-muted">{t.phone}</td>
                  <td className="td">{t.department_code}</td>
                  <td className="td">{t.subject_count}</td>
                  <td className="td"><StatusBadge status={t.status} /></td>
                  <td className="td">
                    <div className="flex gap-1.5">
                      <button className="icon-btn !h-9 !w-9" onClick={() => openEdit(t)} aria-label={`Edit ${t.full_name}`} title="Edit"><Pencil className="h-4 w-4" /></button>
                      <button className="icon-btn !h-9 !w-9" onClick={() => reset(t)} aria-label={`Reset password for ${t.full_name}`} title="Reset password"><KeyRound className="h-4 w-4" /></button>
                      <button className="icon-btn !h-9 !w-9 hover:!text-rose-600" onClick={() => setToDelete(t)} aria-label={`Delete ${t.full_name}`} title="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !items.length && <tr><td colSpan={8} className="td py-10 text-center text-muted">No teachers yet. Add one and give them a login.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!editing} title={editing?.id ? 'Edit teacher' : 'Add teacher'} onClose={() => !saving && setEditing(null)}>
        <form onSubmit={save} noValidate className="space-y-4">
          <div>
            <label htmlFor="t_name" className="label">Full name *</label>
            <input id="t_name" className={`input ${errors.full_name ? 'input-error' : ''}`} value={form.full_name} onChange={set('full_name')} />
            {errors.full_name && <p className="error-text">{errors.full_name}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t_email" className="label">Email *</label>
              <input id="t_email" type="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} />
              {errors.email && <p className="error-text">{errors.email}</p>}
            </div>
            <div>
              <label htmlFor="t_phone" className="label">Phone *</label>
              <input id="t_phone" className={`input ${errors.phone ? 'input-error' : ''}`} value={form.phone} onChange={set('phone')} />
              {errors.phone && <p className="error-text">{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="t_dept" className="label">Department *</label>
              <select id="t_dept" className={`input ${errors.department_id ? 'input-error' : ''}`} value={form.department_id} onChange={set('department_id')}>
                <option value="">Select…</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.department_name}</option>)}
              </select>
              {errors.department_id && <p className="error-text">{errors.department_id}</p>}
            </div>
            <div>
              <label htmlFor="t_status" className="label">Status</label>
              <select id="t_status" className="input" value={form.status} onChange={set('status')}><option>Active</option><option>Inactive</option></select>
            </div>
          </div>
          <div>
            <label htmlFor="t_desig" className="label">Designation</label>
            <input id="t_desig" className="input" value={form.designation} onChange={set('designation')} placeholder="e.g. Assistant Professor" />
          </div>
          {!editing?.id && <p className="text-xs text-muted">A random login password is created and shown to you once after saving.</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} {editing?.id ? 'Save changes' : 'Add teacher'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!toDelete} title="Delete teacher?" loading={deleting} onConfirm={remove} onClose={() => setToDelete(null)}
        message={toDelete ? `Delete ${toDelete.full_name}? Their subjects stay, but become unassigned. Attendance and marks already saved are kept.` : ''} />
      <CredentialsModal open={!!creds} {...(creds || {})} onClose={() => setCreds(null)} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import { createSubject, deleteSubject, getSubjects, getTeachers, updateSubject } from '../services/staffService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ordinal } from '../utils/format';

const EMPTY = { subject_code: '', subject_name: '', department_id: '', year_of_study: 1, teacher_id: '' };

export default function Subjects() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => getSubjects().then(setItems).catch((e) => toast.error(getErrorMessage(e, 'Could not load subjects'))).finally(() => setLoading(false));
  useEffect(() => {
    load();
    getDepartments().then(setDepartments).catch(() => {});
    getTeachers().then((t) => setTeachers(t.filter((x) => x.status === 'Active'))).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => { setForm({ ...EMPTY, department_id: departments[0]?.id || '' }); setErrors({}); setEditing({}); };
  const openEdit = (s) => { setForm({ subject_code: s.subject_code, subject_name: s.subject_name, department_id: s.department_id, year_of_study: s.year_of_study, teacher_id: s.teacher_id || '' }); setErrors({}); setEditing(s); };
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (!/^[A-Za-z0-9-]{2,20}$/.test(form.subject_code.trim())) er.subject_code = 'Code must be 2–20 letters, digits or dashes';
    if (form.subject_name.trim().length < 2) er.subject_name = 'Enter the subject name';
    if (!form.department_id) er.department_id = 'Select a department';
    setErrors(er);
    if (Object.keys(er).length) return;

    setSaving(true);
    try {
      const payload = { ...form, subject_code: form.subject_code.trim().toUpperCase(), subject_name: form.subject_name.trim(), teacher_id: form.teacher_id || '' };
      if (editing.id) await updateSubject(editing.id, payload); else await createSubject(payload);
      toast.success(editing.id ? 'Subject updated' : 'Subject created');
      setEditing(null);
      load();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err, 'Could not save the subject'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try { await deleteSubject(toDelete.id); toast.success('Subject deleted'); setToDelete(null); load(); }
    catch (err) { toast.error(getErrorMessage(err, 'Could not delete the subject')); setToDelete(null); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">{loading ? 'Loading…' : `${items.length} subjects. Students of the same department and year form the class.`}</p>
        <button className="btn-primary" onClick={openNew} disabled={!departments.length}><Plus className="h-4 w-4" /> Add Subject</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse">
            <thead><tr>{['Code', 'Subject', 'Department', 'Year', 'Teacher', 'Students', 'Actions'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>
              {loading && Array.from({ length: 4 }).map((_, i) => <tr key={i} className="row">{Array.from({ length: 7 }).map((__, j) => <td key={j} className="td"><div className="skeleton h-5 w-20" /></td>)}</tr>)}
              {items.map((s) => (
                <tr key={s.id} className="row">
                  <td className="td font-semibold text-brand">{s.subject_code}</td>
                  <td className="td font-semibold">{s.subject_name}</td>
                  <td className="td">{s.department_code}</td>
                  <td className="td">{ordinal(s.year_of_study)} year</td>
                  <td className="td">{s.teacher_name || <span className="text-muted">Unassigned</span>}</td>
                  <td className="td">{s.student_count}</td>
                  <td className="td">
                    <div className="flex gap-1.5">
                      <button className="icon-btn !h-9 !w-9" onClick={() => openEdit(s)} aria-label={`Edit ${s.subject_name}`}><Pencil className="h-4 w-4" /></button>
                      <button className="icon-btn !h-9 !w-9 hover:!text-rose-600" onClick={() => setToDelete(s)} aria-label={`Delete ${s.subject_name}`}><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && !items.length && <tr><td colSpan={7} className="td py-10 text-center text-muted">No subjects yet. Add subjects, then assign a teacher to each.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!editing} title={editing?.id ? 'Edit subject' : 'Add subject'} onClose={() => !saving && setEditing(null)}>
        <form onSubmit={save} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="s_code" className="label">Code *</label>
              <input id="s_code" className={`input uppercase ${errors.subject_code ? 'input-error' : ''}`} value={form.subject_code} onChange={set('subject_code')} placeholder="CS101" />
              {errors.subject_code && <p className="error-text">{errors.subject_code}</p>}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="s_name" className="label">Subject name *</label>
              <input id="s_name" className={`input ${errors.subject_name ? 'input-error' : ''}`} value={form.subject_name} onChange={set('subject_name')} placeholder="Programming in C" />
              {errors.subject_name && <p className="error-text">{errors.subject_name}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="s_dept" className="label">Department *</label>
              <select id="s_dept" className={`input ${errors.department_id ? 'input-error' : ''}`} value={form.department_id} onChange={set('department_id')}>
                <option value="">Select…</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.department_name}</option>)}
              </select>
              {errors.department_id && <p className="error-text">{errors.department_id}</p>}
            </div>
            <div>
              <label htmlFor="s_year" className="label">Year *</label>
              <select id="s_year" className="input" value={form.year_of_study} onChange={set('year_of_study')}>
                {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>{ordinal(y)} year</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="s_teacher" className="label">Teacher</label>
            <select id="s_teacher" className="input" value={form.teacher_id} onChange={set('teacher_id')}>
              <option value="">Unassigned</option>
              {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name} ({t.department_code})</option>)}
            </select>
            <p className="mt-1 text-xs text-muted">Only the assigned teacher can take attendance and enter marks for this subject.</p>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} {editing?.id ? 'Save changes' : 'Add subject'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!toDelete} title="Delete subject?" loading={deleting} onConfirm={remove} onClose={() => setToDelete(null)}
        message={toDelete ? `Delete ${toDelete.subject_name}? All attendance and marks recorded for this subject will be deleted too.` : ''} />
    </div>
  );
}

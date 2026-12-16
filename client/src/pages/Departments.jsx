import { useEffect, useState } from 'react';
import { Building2, Loader2, Pencil, Plus, Trash2, Users } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmModal from '../components/ConfirmModal';
import { createDepartment, deleteDepartment, getDepartments, updateDepartment } from '../services/departmentService';
import { getErrorMessage, getFieldErrors } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMPTY = { department_name: '', department_code: '', description: '' };

export default function Departments() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => getDepartments().then(setItems).catch((e) => toast.error(getErrorMessage(e, 'Could not load departments'))).finally(() => setLoading(false));
  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNew = () => { setForm(EMPTY); setErrors({}); setEditing({}); };
  const openEdit = (d) => { setForm({ department_name: d.department_name, department_code: d.department_code, description: d.description || '' }); setErrors({}); setEditing(d); };
  const set = (k) => (e) => { setForm((f) => ({ ...f, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined })); };

  const save = async (e) => {
    e.preventDefault();
    const er = {};
    if (form.department_name.trim().length < 2) er.department_name = 'Name must be at least 2 characters';
    if (!/^[A-Za-z0-9]{2,10}$/.test(form.department_code.trim())) er.department_code = 'Code must be 2–10 letters or digits';
    setErrors(er);
    if (Object.keys(er).length) return;

    setSaving(true);
    try {
      const payload = { ...form, department_name: form.department_name.trim(), department_code: form.department_code.trim().toUpperCase() };
      if (editing.id) await updateDepartment(editing.id, payload); else await createDepartment(payload);
      toast.success(editing.id ? 'Department updated' : 'Department created');
      setEditing(null);
      load();
    } catch (err) {
      setErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err, 'Could not save the department'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteDepartment(toDelete.id);
      toast.success('Department deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not delete the department'));
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted">{loading ? 'Loading…' : `${items.length} departments`}</p>
        <button className="btn-primary" onClick={openNew}><Plus className="h-4 w-4" /> Add Department</button>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="card p-5"><div className="skeleton h-32 w-full" /></div>)}</div>
      ) : items.length === 0 ? (
        <div className="card flex flex-col items-center px-6 py-16 text-center">
          <Building2 className="h-10 w-10 text-brand" />
          <h3 className="mt-4 text-lg font-bold">No departments yet</h3>
          <p className="mt-1 text-sm text-muted">Departments group your students. Create the first one.</p>
          <button className="btn-primary mt-5" onClick={openNew}><Plus className="h-4 w-4" /> Add Department</button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((d) => (
            <article key={d.id} className="card card-hover flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="rounded-md px-2.5 py-1 text-xs font-bold" style={{ background: 'var(--primary-soft)', color: 'var(--primary)' }}>{d.department_code}</span>
                <div className="flex gap-1.5">
                  <button className="icon-btn !h-9 !w-9" onClick={() => openEdit(d)} aria-label={`Edit ${d.department_name}`}><Pencil className="h-4 w-4" /></button>
                  <button className="icon-btn !h-9 !w-9 hover:!text-rose-600" onClick={() => setToDelete(d)} aria-label={`Delete ${d.department_name}`}><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h3 className="mt-4 text-lg font-bold leading-snug">{d.department_name}</h3>
              <p className="mt-1.5 flex-1 text-sm text-muted">{d.description || 'No description provided.'}</p>
              <p className="mt-4 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4 text-brand-accent" /> {d.student_count} {d.student_count === 1 ? 'student' : 'students'}</p>
            </article>
          ))}
        </div>
      )}

      <Modal open={!!editing} title={editing?.id ? 'Edit department' : 'Add department'} onClose={() => !saving && setEditing(null)}>
        <form onSubmit={save} noValidate className="space-y-4">
          <div>
            <label htmlFor="department_name" className="label">Department name <span className="text-brand-accent">*</span></label>
            <input id="department_name" className={`input ${errors.department_name ? 'input-error' : ''}`} value={form.department_name} onChange={set('department_name')} placeholder="e.g. Computer Science" />
            {errors.department_name && <p className="error-text">{errors.department_name}</p>}
          </div>
          <div>
            <label htmlFor="department_code" className="label">Department code <span className="text-brand-accent">*</span></label>
            <input id="department_code" className={`input uppercase ${errors.department_code ? 'input-error' : ''}`} value={form.department_code} onChange={set('department_code')} placeholder="e.g. CSE" maxLength={10} />
            {errors.department_code && <p className="error-text">{errors.department_code}</p>}
          </div>
          <div>
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" rows={3} className={`input ${errors.description ? 'input-error' : ''}`} value={form.description} onChange={set('description')} placeholder="What does this department teach?" />
            {errors.description && <p className="error-text">{errors.description}</p>}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" className="btn-ghost" onClick={() => setEditing(null)} disabled={saving}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} {editing?.id ? 'Save changes' : 'Create department'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!toDelete} title="Delete department?" loading={deleting} onConfirm={remove} onClose={() => setToDelete(null)}
        message={toDelete ? `Delete ${toDelete.department_name}? Departments that still have students cannot be deleted.` : ''} />
    </div>
  );
}

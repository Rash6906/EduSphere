import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, Loader2, Save, RotateCcw, X } from 'lucide-react';
import Avatar from './Avatar';
import { todayISO } from '../utils/format';

const PHONE = /^\+?[0-9\s\-()]{7,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const EMPTY = {
  full_name: '', email: '', phone: '', date_of_birth: '', gender: '', address: '',
  department_id: '', course: '', year_of_study: '', admission_date: todayISO(), status: 'Active',
};

const toValues = (s) => !s ? EMPTY : {
  full_name: s.full_name, email: s.email, phone: s.phone, date_of_birth: s.date_of_birth?.slice(0, 10) || '',
  gender: s.gender, address: s.address, department_id: String(s.department_id), course: s.course,
  year_of_study: String(s.year_of_study), admission_date: s.admission_date?.slice(0, 10) || '', status: s.status,
};

const validate = (v) => {
  const e = {};
  if (!v.full_name.trim()) e.full_name = 'Full name is required';
  else if (v.full_name.trim().length < 2) e.full_name = 'Full name must be at least 2 characters';
  if (!v.email.trim()) e.email = 'Email is required';
  else if (!EMAIL.test(v.email.trim())) e.email = 'Enter a valid email address';
  if (!v.phone.trim()) e.phone = 'Phone number is required';
  else if (!PHONE.test(v.phone.trim())) e.phone = 'Enter a valid phone number (7–15 digits, optional +)';
  if (!v.date_of_birth) e.date_of_birth = 'Date of birth is required';
  else if (new Date(v.date_of_birth) >= new Date()) e.date_of_birth = 'Date of birth must be in the past';
  if (!v.gender) e.gender = 'Select a gender';
  if (!v.address.trim()) e.address = 'Address is required';
  if (!v.department_id) e.department_id = 'Select a department';
  if (!v.course.trim()) e.course = 'Course is required';
  if (!v.year_of_study) e.year_of_study = 'Select the year of study';
  if (!v.admission_date) e.admission_date = 'Admission date is required';
  return e;
};

function Field({ label, name, error, required = true, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">{label}{required && <span className="text-brand-accent"> *</span>}</label>
      {children}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}

export default function StudentForm({ student, departments, submitting, serverErrors, submitLabel = 'Save student', onSubmit, onCancel }) {
  const initial = useMemo(() => toValues(student), [student]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => { setValues(initial); }, [initial]);
  useEffect(() => { if (serverErrors && Object.keys(serverErrors).length) setErrors((e) => ({ ...e, ...serverErrors })); }, [serverErrors]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const set = (name) => (e) => {
    setValues((v) => ({ ...v, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: undefined }));
  };
  const cls = (name) => `input ${errors[name] ? 'input-error' : ''}`;

  const pickFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) { setErrors((er) => ({ ...er, profile_photo: 'Use a JPG, PNG or WEBP image' })); return; }
    if (f.size > 2 * 1024 * 1024) { setErrors((er) => ({ ...er, profile_photo: 'Image must be 2 MB or smaller' })); return; }
    setErrors((er) => ({ ...er, profile_photo: undefined }));
    setFile(f); setRemovePhoto(false); setPreview(URL.createObjectURL(f));
  };

  const clearPhoto = () => {
    setFile(null); setPreview(null); setRemovePhoto(true);
    if (fileRef.current) fileRef.current.value = '';
  };

  const reset = () => {
    setValues(initial); setErrors({}); setFile(null); setPreview(null); setRemovePhoto(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const submit = (e) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(Object.keys(found)[0])?.focus();
      return;
    }
    const fd = new FormData();
    Object.entries(values).forEach(([k, v]) => fd.append(k, typeof v === 'string' ? v.trim() : v));
    if (file) fd.append('profile_photo', file);
    if (removePhoto && !file) fd.append('remove_photo', 'true');
    onSubmit(fd);
  };

  const shownPhoto = preview || (!removePhoto ? student?.profile_photo : null);

  return (
    <form onSubmit={submit} noValidate className="card p-5 sm:p-7">
      <div className="mb-7 flex flex-wrap items-center gap-5">
        {preview ? <img src={preview} alt="Selected profile" className="h-20 w-20 rounded-full object-cover ring-2 ring-white/20" /> : <Avatar name={values.full_name || 'New Student'} src={shownPhoto} size={80} />}
        <div>
          <p className="text-sm font-semibold">Profile photo <span className="font-normal text-muted">(optional)</span></p>
          <p className="text-xs text-muted">JPG, PNG or WEBP, up to 2 MB</p>
          <div className="mt-2 flex gap-2">
            <input ref={fileRef} id="profile_photo" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pickFile} />
            <label htmlFor="profile_photo" className="btn-ghost cursor-pointer !px-3 !py-2 text-xs"><ImagePlus className="h-4 w-4" /> Choose image</label>
            {(file || shownPhoto) && <button type="button" onClick={clearPhoto} className="btn-ghost !px-3 !py-2 text-xs"><X className="h-4 w-4" /> Remove</button>}
          </div>
          {errors.profile_photo && <p className="error-text">{errors.profile_photo}</p>}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" name="full_name" error={errors.full_name}>
          <input id="full_name" className={cls('full_name')} value={values.full_name} onChange={set('full_name')} placeholder="e.g. Ananya Raman" autoComplete="off" />
        </Field>
        <Field label="Email address" name="email" error={errors.email}>
          <input id="email" type="email" className={cls('email')} value={values.email} onChange={set('email')} placeholder="name@example.com" autoComplete="off" />
        </Field>
        <Field label="Phone number" name="phone" error={errors.phone}>
          <input id="phone" type="tel" className={cls('phone')} value={values.phone} onChange={set('phone')} placeholder="+91 98765 43210" />
        </Field>
        <Field label="Date of birth" name="date_of_birth" error={errors.date_of_birth}>
          <input id="date_of_birth" type="date" max={todayISO()} className={cls('date_of_birth')} value={values.date_of_birth} onChange={set('date_of_birth')} />
        </Field>
        <Field label="Gender" name="gender" error={errors.gender}>
          <select id="gender" className={cls('gender')} value={values.gender} onChange={set('gender')}>
            <option value="">Select gender</option><option>Male</option><option>Female</option><option>Other</option>
          </select>
        </Field>
        <Field label="Department" name="department_id" error={errors.department_id}>
          <select id="department_id" className={cls('department_id')} value={values.department_id} onChange={set('department_id')}>
            <option value="">Select department</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.department_name} ({d.department_code})</option>)}
          </select>
        </Field>
        <Field label="Course" name="course" error={errors.course}>
          <input id="course" className={cls('course')} value={values.course} onChange={set('course')} placeholder="e.g. B.E. Computer Science" />
        </Field>
        <Field label="Year of study" name="year_of_study" error={errors.year_of_study}>
          <select id="year_of_study" className={cls('year_of_study')} value={values.year_of_study} onChange={set('year_of_study')}>
            <option value="">Select year</option>
            {[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </Field>
        <Field label="Admission date" name="admission_date" error={errors.admission_date}>
          <input id="admission_date" type="date" className={cls('admission_date')} value={values.admission_date} onChange={set('admission_date')} />
        </Field>
        <Field label="Student status" name="status" error={errors.status}>
          <select id="status" className={cls('status')} value={values.status} onChange={set('status')}>
            <option>Active</option><option>Inactive</option>
          </select>
        </Field>
        <Field label="Address" name="address" error={errors.address} className="sm:col-span-2">
          <textarea id="address" rows={3} className={cls('address')} value={values.address} onChange={set('address')} placeholder="Street, city, state, postal code" />
        </Field>
      </div>

      <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button type="button" className="btn-ghost" onClick={onCancel} disabled={submitting}>Cancel</button>
        <button type="button" className="btn-ghost" onClick={reset} disabled={submitting}><RotateCcw className="h-4 w-4" /> Reset</button>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} {submitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}

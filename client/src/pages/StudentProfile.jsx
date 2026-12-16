import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CreditCard, GraduationCap, KeyRound, Mail, MapPin, Pencil, Phone, Trash2, User } from 'lucide-react';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import CredentialsModal from '../components/CredentialsModal';
import Detail from '../components/Detail';
import { deleteStudent, getStudent, resetStudentPassword } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, ordinal } from '../utils/format';

export default function StudentProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [creds, setCreds] = useState(null);

  useEffect(() => {
    setLoading(true);
    getStudent(id).then(setS)
      .catch((e) => { toast.error(getErrorMessage(e, 'Student not found')); navigate('/students', { replace: true }); })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteStudent(id);
      toast.success(`${s.full_name} was deleted`);
      navigate('/students', { replace: true });
    } catch (e) {
      toast.error(getErrorMessage(e, 'Could not delete the student'));
      setDeleting(false);
    }
  };

  const resetLogin = async () => {
    try {
      const r = await resetStudentPassword(id);
      setCreds({ who: s.full_name, email: r.email, password: r.temporary_password, title: s.has_login ? 'Password reset' : 'Student login created' });
      setS((x) => ({ ...x, has_login: 1 }));
    } catch (e) { toast.error(getErrorMessage(e, 'Could not set the password')); }
  };

  if (loading || !s) return <div className="mx-auto max-w-5xl space-y-5"><div className="card p-7"><div className="skeleton h-40 w-full" /></div><div className="card p-7"><div className="skeleton h-64 w-full" /></div></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <Link to="/students" className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to students</Link>

      <section className="card p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <Avatar name={s.full_name} src={s.profile_photo} size={112} />
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-2xl font-extrabold">{s.full_name}</h2>
            <p className="mt-1 text-sm text-muted">{s.student_id} · {s.course}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:justify-start"><StatusBadge status={s.status} /><span className="text-xs text-muted">{s.has_login ? 'Can sign in' : 'No login yet'}</span></div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Link to={`/students/${s.id}/id-card`} className="btn-ghost"><CreditCard className="h-4 w-4" /> ID card</Link>
            <button className="btn-ghost" onClick={resetLogin}><KeyRound className="h-4 w-4" /> {s.has_login ? 'Reset password' : 'Create login'}</button>
            <Link to={`/students/${s.id}/edit`} className="btn-primary"><Pencil className="h-4 w-4" /> Edit</Link>
            <button className="btn-ghost !text-rose-600" onClick={() => setConfirm(true)}><Trash2 className="h-4 w-4" /> Delete</button>
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-7">
        <h3 className="mb-4 text-base font-bold">Student details</h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Detail icon={User} label="Student ID" value={s.student_id} />
          <Detail icon={User} label="Full name" value={s.full_name} />
          <Detail icon={Mail} label="Email" value={s.email} />
          <Detail icon={Phone} label="Phone" value={s.phone} />
          <Detail icon={Calendar} label="Date of birth" value={formatDate(s.date_of_birth)} />
          <Detail icon={User} label="Gender" value={s.gender} />
          <Detail icon={GraduationCap} label="Department" value={`${s.department_name} (${s.department_code})`} />
          <Detail icon={GraduationCap} label="Course" value={s.course} />
          <Detail icon={GraduationCap} label="Year of study" value={`${ordinal(s.year_of_study)} year`} />
          <Detail icon={Calendar} label="Admission date" value={formatDate(s.admission_date)} />
          <Detail icon={User} label="Status" value={s.status} />
          <Detail icon={MapPin} label="Address" value={s.address} />
        </div>
      </section>

      <CredentialsModal open={!!creds} {...(creds || {})} onClose={() => setCreds(null)} />
      <ConfirmModal open={confirm} title="Delete student?" loading={deleting} onConfirm={remove} onClose={() => setConfirm(false)}
        message={`This will permanently remove ${s.full_name} (${s.student_id}). This action cannot be undone.`} />
    </div>
  );
}

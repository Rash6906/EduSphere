import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CreditCard, GraduationCap, Mail, MapPin, Phone, User } from 'lucide-react';
import Avatar from '../components/Avatar';
import Detail from '../components/Detail';
import StatusBadge from '../components/StatusBadge';
import { getMyProfile } from '../services/meService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, ordinal } from '../utils/format';

export default function MyProfile() {
  const toast = useToast();
  const [s, setS] = useState(null);
  useEffect(() => { getMyProfile().then(setS).catch((e) => toast.error(getErrorMessage(e, 'Could not load your profile'))); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!s) return <div className="card mx-auto max-w-4xl p-7"><div className="skeleton h-64 w-full" /></div>;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="card p-6 sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <Avatar name={s.full_name} src={s.profile_photo} size={104} />
          <div className="min-w-0 flex-1">
            <h2 className="break-words text-2xl font-bold">{s.full_name}</h2>
            <p className="mt-1 text-sm text-muted">{s.student_id} · {s.course}</p>
            <div className="mt-3 flex justify-center sm:justify-start"><StatusBadge status={s.status} /></div>
          </div>
          <Link to="/id-card" className="btn-primary"><CreditCard className="h-4 w-4" /> My ID card</Link>
        </div>
      </section>
      <section className="card p-5 sm:p-7">
        <h3 className="mb-1 text-base font-bold">My details</h3>
        <p className="mb-4 text-sm text-muted">To correct anything here, ask the administrator.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Detail icon={User} label="Student ID" value={s.student_id} />
          <Detail icon={Mail} label="Email" value={s.email} />
          <Detail icon={Phone} label="Phone" value={s.phone} />
          <Detail icon={Calendar} label="Date of birth" value={formatDate(s.date_of_birth)} />
          <Detail icon={User} label="Gender" value={s.gender} />
          <Detail icon={GraduationCap} label="Department" value={`${s.department_name} (${s.department_code})`} />
          <Detail icon={GraduationCap} label="Course" value={s.course} />
          <Detail icon={GraduationCap} label="Year of study" value={`${ordinal(s.year_of_study)} year`} />
          <Detail icon={Calendar} label="Admission date" value={formatDate(s.admission_date)} />
          <Detail icon={MapPin} label="Address" value={s.address} />
        </div>
      </section>
    </div>
  );
}

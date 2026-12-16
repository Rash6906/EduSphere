import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import IdCard from '../components/IdCard';
import { getStudent } from '../services/studentService';
import { getMyProfile } from '../services/meService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const SIDES = [['both', 'Front and back'], ['front', 'Front'], ['back', 'Back']];

// /students/:id/id-card (admin)  and  /id-card (student, own card)
export default function IdCardPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [s, setS] = useState(null);
  const [side, setSide] = useState('both');

  useEffect(() => {
    const load = id ? getStudent(id) : getMyProfile();
    load.then(setS).catch((e) => { toast.error(getErrorMessage(e, 'Could not load the card')); navigate('/', { replace: true }); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!s) return <div className="card mx-auto max-w-4xl p-7"><div className="skeleton h-64 w-full" /></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {user.role === 'admin' && <Link to={`/students/${s.id}`} className="no-print inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> Back to profile</Link>}

      <div className="no-print card flex flex-wrap items-center justify-between gap-3 p-4 sm:px-5">
        <div>
          <p className="font-bold">{s.full_name}</p>
          <p className="text-sm text-muted">{s.student_id} · standard ID card, 54 × 85.6 mm</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1 rounded-xl p-1" style={{ background: 'var(--hover)' }}>
            {SIDES.map(([k, label]) => (
              <button key={k} onClick={() => setSide(k)} className={`rounded-lg px-3 py-1.5 text-sm font-bold transition ${side === k ? 'text-ink shadow-sm' : 'text-muted hover:text-ink'}`} style={side === k ? { background: 'var(--card-strong)' } : undefined}>{label}</button>
            ))}
          </div>
          <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / Save as PDF</button>
        </div>
      </div>

      <div className="card overflow-x-auto p-6 sm:p-10" style={{ background: 'linear-gradient(135deg, var(--hero-from), var(--hero-to))' }}>
        <div className="print-area flex justify-center"><IdCard student={s} side={side} zoom /></div>
      </div>
      <p className="no-print text-xs text-muted">In the print window choose “Save as PDF” as the printer to get a file. Set Scale to 100% and turn on “Background graphics” so the colours print.</p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import Logo from '../components/Logo';
import { verifyStudent } from '../services/meService';
import { INSTITUTION } from '../config';
import { ordinal } from '../utils/format';

// Public page opened by scanning the QR code on an ID card
export default function Verify() {
  const { studentId } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    verifyStudent(studentId).then((data) => setState({ data })).catch(() => setState({ notFound: true }));
  }, [studentId]);

  const d = state.data;
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm p-7 text-center">
        <div className="mb-5 flex justify-center"><Logo size={44} /></div>
        <p className="text-sm text-muted">{INSTITUTION.name}</p>
        {state.loading && <div className="skeleton mx-auto mt-6 h-24 w-full" />}
        {state.notFound && (
          <>
            <XCircle className="mx-auto mt-6 h-12 w-12" style={{ color: '#c2543a' }} />
            <h1 className="mt-3 text-xl font-bold">Card not recognised</h1>
            <p className="mt-1 text-sm text-muted">No student has the ID <b>{studentId}</b>.</p>
          </>
        )}
        {d && (
          <>
            {d.valid ? <CheckCircle2 className="mx-auto mt-6 h-12 w-12" style={{ color: '#2a9d8f' }} /> : <XCircle className="mx-auto mt-6 h-12 w-12" style={{ color: '#c2543a' }} />}
            <h1 className="mt-3 text-xl font-bold">{d.valid ? 'Valid student ID' : 'This student is not active'}</h1>
            <dl className="mt-5 space-y-2 text-left text-sm">
              {[['Name', d.full_name], ['Student ID', d.student_id], ['Department', d.department_name], ['Course', `${d.course} · ${ordinal(d.year_of_study)} year`]].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 rounded-lg p-3" style={{ background: 'var(--hover)' }}><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>
              ))}
            </dl>
          </>
        )}
      </div>
    </div>
  );
}

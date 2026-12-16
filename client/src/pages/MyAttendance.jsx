import { useEffect, useState } from 'react';
import ProgressBar from '../components/ProgressBar';
import { getMyAttendance } from '../services/meService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate } from '../utils/format';

const COLOR = { Present: '#2a9d8f', Late: '#e08a1e', Absent: '#c2543a' };

export default function MyAttendance() {
  const toast = useToast();
  const [data, setData] = useState(null);
  useEffect(() => { getMyAttendance().then(setData).catch((e) => toast.error(getErrorMessage(e, 'Could not load attendance'))); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) return <div className="card mx-auto max-w-4xl p-6"><div className="skeleton h-64 w-full" /></div>;
  if (!data.subjects.length) return <p className="card mx-auto max-w-xl p-10 text-center text-muted">No attendance has been recorded for you yet.</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="card p-5">
        <p className="text-sm font-semibold text-muted">Overall attendance</p>
        <p className="mt-1 text-4xl font-bold" style={data.overall < 75 ? { color: '#c2543a' } : undefined}>{data.overall}%</p>
        <div className="mt-3"><ProgressBar percent={data.overall} /></div>
        <p className="mt-2 text-xs text-muted">{data.overall < 75 ? 'Below the usual 75% requirement. Please speak to your teacher.' : 'You are above the usual 75% requirement.'} Late counts as attended.</p>
      </section>

      <section className="card overflow-hidden">
        <h3 className="p-4 text-base font-bold">By subject</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead><tr>{['Subject', 'Classes', 'Present', 'Late', 'Absent', 'Attendance'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>
              {data.subjects.map((s) => (
                <tr key={s.id} className="row">
                  <td className="td"><span className="font-semibold">{s.subject_name}</span> <span className="text-xs text-muted">{s.subject_code}</span></td>
                  <td className="td">{s.total}</td><td className="td">{s.present}</td><td className="td">{s.late}</td><td className="td">{s.absent}</td>
                  <td className="td w-52"><div className="flex items-center gap-3"><div className="flex-1"><ProgressBar percent={s.percent} /></div><b className="w-14 text-right text-sm">{s.percent}%</b></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card overflow-hidden">
        <h3 className="p-4 text-base font-bold">Recent classes</h3>
        <ul>
          {data.recent.map((r, i) => (
            <li key={i} className="row flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span className="min-w-0 truncate"><b>{r.subject_name}</b> <span className="text-muted">· {formatDate(r.attendance_date)}</span></span>
              <span className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ background: COLOR[r.status] }}>{r.status}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

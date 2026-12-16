import { useEffect, useMemo, useState } from 'react';
import { getMyMarks } from '../services/meService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const pct = (m) => Math.round((m.marks_obtained / m.max_marks) * 1000) / 10;

export default function MyMarks() {
  const toast = useToast();
  const [rows, setRows] = useState(null);
  useEffect(() => { getMyMarks().then(setRows).catch((e) => toast.error(getErrorMessage(e, 'Could not load marks'))); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groups = useMemo(() => {
    const map = new Map();
    (rows || []).forEach((r) => {
      if (!map.has(r.subject_code)) map.set(r.subject_code, { code: r.subject_code, name: r.subject_name, items: [] });
      map.get(r.subject_code).items.push(r);
    });
    return [...map.values()].map((g) => ({ ...g, avg: g.items.reduce((a, m) => a + pct(m), 0) / g.items.length }));
  }, [rows]);

  if (!rows) return <div className="card mx-auto max-w-4xl p-6"><div className="skeleton h-64 w-full" /></div>;
  if (!rows.length) return <p className="card mx-auto max-w-xl p-10 text-center text-muted">No marks have been entered for you yet.</p>;
  const overall = groups.reduce((a, g) => a + g.avg, 0) / groups.length;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="card p-5">
        <p className="text-sm font-semibold text-muted">Average across subjects</p>
        <p className="mt-1 text-4xl font-bold">{overall.toFixed(1)}%</p>
        <p className="mt-1 text-xs text-muted">Each exam is counted as a percentage of its maximum marks.</p>
      </section>
      {groups.map((g) => (
        <section key={g.code} className="card overflow-hidden">
          <div className="flex items-center justify-between gap-3 p-4">
            <h3 className="font-bold">{g.name} <span className="text-sm font-normal text-muted">{g.code}</span></h3>
            <span className="text-sm text-muted">Average <b className="text-ink">{g.avg.toFixed(1)}%</b></span>
          </div>
          <table className="w-full border-collapse">
            <thead><tr>{['Exam', 'Marks', 'Out of', 'Percent'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
            <tbody>
              {g.items.map((m) => (
                <tr key={m.id} className="row"><td className="td font-semibold">{m.exam_type}</td><td className="td">{m.marks_obtained}</td><td className="td text-muted">{m.max_marks}</td><td className="td">{pct(m)}%</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}

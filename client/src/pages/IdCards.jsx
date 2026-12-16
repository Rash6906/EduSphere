import { useEffect, useMemo, useState } from 'react';
import { Printer } from 'lucide-react';
import IdCard from '../components/IdCard';
import { getStudents } from '../services/studentService';
import { getDepartments } from '../services/departmentService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

// Pick a class, tick students, print a sheet of cards (8 per A4 page when printed front only)
export default function IdCards() {
  const toast = useToast();
  const [departments, setDepartments] = useState([]);
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [students, setStudents] = useState([]);
  const [picked, setPicked] = useState(new Set());
  const [side, setSide] = useState('front');
  const [loading, setLoading] = useState(false);

  useEffect(() => { getDepartments().then(setDepartments).catch(() => {}); }, []);
  useEffect(() => {
    setLoading(true);
    getStudents({ department, year, status: 'Active', sortBy: 'full_name', order: 'asc', limit: 100 })
      .then((res) => { setStudents(res.data); setPicked(new Set(res.data.map((s) => s.id))); })
      .catch((e) => toast.error(getErrorMessage(e, 'Could not load students')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [department, year]);

  const chosen = useMemo(() => students.filter((s) => picked.has(s.id)), [students, picked]);
  const toggle = (id) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="space-y-5">
      <div className="no-print card flex flex-wrap items-end gap-4 p-4">
        <div>
          <label htmlFor="f_dept" className="label">Department</label>
          <select id="f_dept" className="input" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.department_code}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f_year" className="label">Year</label>
          <select id="f_year" className="input" value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All</option>{[1, 2, 3, 4, 5, 6].map((y) => <option key={y} value={y}>Year {y}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="f_side" className="label">Print</label>
          <select id="f_side" className="input" value={side} onChange={(e) => setSide(e.target.value)}>
            <option value="front">Front side</option><option value="back">Back side</option><option value="both">Front and back</option>
          </select>
        </div>
        <label className="flex items-center gap-2 pb-2.5 text-sm font-semibold">
          <input type="checkbox" checked={students.length > 0 && picked.size === students.length} onChange={(e) => setPicked(e.target.checked ? new Set(students.map((s) => s.id)) : new Set())} />
          Select all ({picked.size}/{students.length})
        </label>
        <button className="btn-primary ml-auto" disabled={!chosen.length} onClick={() => window.print()}><Printer className="h-4 w-4" /> Print {chosen.length} card{chosen.length === 1 ? '' : 's'}</button>
      </div>

      <p className="no-print text-xs font-medium text-muted">Active students only, up to 100 at a time. Untick anyone you do not want. For duplex printing, print the front side first, then the back side.</p>

      {loading ? <div className="card p-6"><div className="skeleton h-64 w-full" /></div> : students.length === 0 ? (
        <p className="card p-10 text-center text-muted">No active students match these filters.</p>
      ) : (
        <>
          <div className="no-print grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {students.map((s) => (
              <label key={s.id} className="card card-hover flex cursor-pointer items-center gap-3 p-3.5 text-sm" style={picked.has(s.id) ? { borderColor: 'var(--primary)', background: 'var(--primary-soft)' } : undefined}>
                <input type="checkbox" checked={picked.has(s.id)} onChange={() => toggle(s.id)} />
                <span className="min-w-0"><b className="block truncate">{s.full_name}</b><span className="text-xs text-muted">{s.student_id} · {s.department_name}</span></span>
              </label>
            ))}
          </div>
          <div className="print-area">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6mm' }}>
              {chosen.map((s) => <IdCard key={s.id} student={s} side={side} />)}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

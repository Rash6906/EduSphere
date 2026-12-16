import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCheck, Loader2, Save, XCircle } from 'lucide-react';
import SubjectSelect from '../components/SubjectSelect';
import Avatar from '../components/Avatar';
import ProgressBar from '../components/ProgressBar';
import useSubjects from '../hooks/useSubjects';
import { getAttendanceSheet, getAttendanceSummary, saveAttendance } from '../services/staffService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatDate, todayISO } from '../utils/format';

const STATUS = [
  ['Present', '#2a9d8f'],
  ['Late', '#e08a1e'],
  ['Absent', '#c2543a'],
];

export default function Attendance() {
  const toast = useToast();
  const { subjects, loading: loadingSubjects } = useSubjects();
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [tab, setTab] = useState('take');
  const [sheet, setSheet] = useState(null);
  const [marks, setMarks] = useState({}); // student id -> status
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSheet = useCallback(async () => {
    if (!subjectId) { setSheet(null); return; }
    setLoading(true);
    try {
      const data = await getAttendanceSheet(subjectId, date);
      setSheet(data);
      // students without a saved status start as Present (the usual case), the teacher changes the exceptions
      setMarks(Object.fromEntries(data.students.map((s) => [s.id, s.status || 'Present'])));
    } catch (e) { toast.error(getErrorMessage(e, 'Could not load the class')); setSheet(null); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, date]);

  const loadSummary = useCallback(async () => {
    if (!subjectId) { setSummary(null); return; }
    setLoading(true);
    try { setSummary(await getAttendanceSummary(subjectId)); }
    catch (e) { toast.error(getErrorMessage(e, 'Could not load the summary')); setSummary(null); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId]);

  useEffect(() => { if (tab === 'take') loadSheet(); else loadSummary(); }, [tab, loadSheet, loadSummary]);

  const counts = useMemo(() => {
    const c = { Present: 0, Late: 0, Absent: 0 };
    Object.values(marks).forEach((v) => { c[v] += 1; });
    return c;
  }, [marks]);

  const setAll = (status) => setMarks(Object.fromEntries((sheet?.students || []).map((s) => [s.id, status])));

  const save = async () => {
    setSaving(true);
    try {
      const res = await saveAttendance({ subject_id: Number(subjectId), date, records: sheet.students.map((s) => ({ student_id: s.id, status: marks[s.id] })) });
      toast.success(res.message);
      loadSheet();
    } catch (e) { toast.error(getErrorMessage(e, 'Could not save attendance')); }
    finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
          <SubjectSelect subjects={subjects} value={subjectId} onChange={setSubjectId} />
          {tab === 'take' && (
            <div>
              <label htmlFor="att_date" className="label">Date</label>
              <input id="att_date" type="date" className="input" value={date} max={todayISO()} onChange={(e) => e.target.value && setDate(e.target.value)} />
            </div>
          )}
        </div>
        {!loadingSubjects && !subjects.length && <p className="mt-3 text-sm text-muted">No subjects are assigned to you yet. Ask the administrator to assign one.</p>}
        <div className="mt-4 flex gap-1 rounded-lg p-1 sm:w-fit" style={{ background: 'var(--hover)' }}>
          {[['take', 'Take attendance'], ['summary', 'Class summary']].map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-md px-4 py-1.5 text-sm font-semibold ${tab === k ? 'text-ink' : 'text-muted'}`} style={tab === k ? { background: 'var(--card)' } : undefined}>{label}</button>
          ))}
        </div>
      </div>

      {!subjectId ? null : loading ? (
        <div className="card p-6"><div className="skeleton h-48 w-full" /></div>
      ) : tab === 'take' && sheet ? (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-bold">{sheet.subject.subject_code} · {formatDate(date)}</p>
              <p className="text-sm text-muted">
                {sheet.already_marked ? 'Already marked for this day. You can correct it.' : 'Not marked yet.'} &nbsp;
                <span style={{ color: '#2a9d8f' }}>{counts.Present} present</span> · <span style={{ color: '#e08a1e' }}>{counts.Late} late</span> · <span style={{ color: '#c2543a' }}>{counts.Absent} absent</span>
              </p>
            </div>
            <div className="flex gap-2">
              <button className="btn-ghost !py-2" onClick={() => setAll('Present')}><CheckCheck className="h-4 w-4" /> All present</button>
              <button className="btn-ghost !py-2" onClick={() => setAll('Absent')}><XCircle className="h-4 w-4" /> All absent</button>
            </div>
          </div>
          {sheet.students.length === 0 ? (
            <p className="border-t p-8 text-center text-sm text-muted" style={{ borderColor: 'var(--border)' }}>No active students in this class (same department and year as the subject).</p>
          ) : (
            <ul>
              {sheet.students.map((s) => (
                <li key={s.id} className="row flex flex-wrap items-center gap-3 px-4 py-2.5">
                  <Avatar name={s.full_name} src={s.profile_photo} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.full_name}</p>
                    <p className="text-xs text-muted">{s.student_id}</p>
                  </div>
                  <div className="flex gap-1" role="radiogroup" aria-label={`Attendance for ${s.full_name}`}>
                    {STATUS.map(([st, color]) => (
                      <button key={st} role="radio" aria-checked={marks[s.id] === st} onClick={() => setMarks((m) => ({ ...m, [s.id]: st }))}
                        className="rounded-md border px-3 py-1.5 text-xs font-bold transition"
                        style={marks[s.id] === st ? { background: color, borderColor: color, color: '#fff' } : { borderColor: 'var(--border)', color: 'var(--muted)' }}>
                        {st}
                      </button>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
          {sheet.students.length > 0 && (
            <div className="flex justify-end border-t p-4" style={{ borderColor: 'var(--border)' }}>
              <button className="btn-primary" onClick={save} disabled={saving}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save attendance</button>
            </div>
          )}
        </div>
      ) : tab === 'summary' && summary ? (
        <div className="card overflow-hidden">
          <div className="p-4">
            <p className="font-bold">{summary.subject.subject_code} · {summary.sessions} {summary.sessions === 1 ? 'class' : 'classes'} held</p>
            <p className="text-sm text-muted">Late counts as attended. Students under 75% are highlighted.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] border-collapse">
              <thead><tr>{['Student', 'Present', 'Late', 'Absent', 'Attendance'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
              <tbody>
                {summary.students.map((s) => (
                  <tr key={s.id} className="row">
                    <td className="td"><span className="font-semibold">{s.full_name}</span> <span className="text-xs text-muted">{s.student_id}</span></td>
                    <td className="td">{s.present}</td><td className="td">{s.late}</td><td className="td">{s.absent}</td>
                    <td className="td w-56">
                      {s.percent === null ? <span className="text-muted">No data</span> : (
                        <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar percent={s.percent} /></div><b className="w-14 text-right text-sm" style={s.percent < 75 ? { color: '#c2543a' } : undefined}>{s.percent}%</b></div>
                      )}
                    </td>
                  </tr>
                ))}
                {!summary.students.length && <tr><td colSpan={5} className="td py-10 text-center text-muted">No students in this class.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

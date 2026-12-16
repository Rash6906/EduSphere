import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import SubjectSelect from '../components/SubjectSelect';
import Avatar from '../components/Avatar';
import useSubjects from '../hooks/useSubjects';
import { EXAM_TYPES, getMarksSheet, saveMarks } from '../services/staffService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function Marks() {
  const toast = useToast();
  const { subjects, loading: loadingSubjects } = useSubjects();
  const [subjectId, setSubjectId] = useState('');
  const [examType, setExamType] = useState(EXAM_TYPES[0]);
  const [max, setMax] = useState('100');
  const [sheet, setSheet] = useState(null);
  const [values, setValues] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (!subjectId) { setSheet(null); return; }
    setLoading(true);
    try {
      const data = await getMarksSheet(subjectId, examType);
      setSheet(data);
      if (data.max_marks) setMax(String(data.max_marks));
      setValues(Object.fromEntries(data.students.map((s) => [s.id, s.marks_obtained ?? ''])));
    } catch (e) { toast.error(getErrorMessage(e, 'Could not load the class')); setSheet(null); }
    finally { setLoading(false); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectId, examType]);
  useEffect(() => { load(); }, [load]);

  const maxNum = Number(max);
  const invalid = (v) => v !== '' && (Number.isNaN(Number(v)) || Number(v) < 0 || Number(v) > maxNum);
  const stats = useMemo(() => {
    const nums = Object.values(values).filter((v) => v !== '' && !invalid(v)).map(Number);
    return { entered: nums.length, avg: nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, max]);
  const anyInvalid = Object.values(values).some(invalid) || !(maxNum > 0);

  const save = async () => {
    setSaving(true);
    try {
      const res = await saveMarks({ subject_id: Number(subjectId), exam_type: examType, max_marks: maxNum, records: sheet.students.map((s) => ({ student_id: s.id, marks_obtained: values[s.id] })) });
      toast.success(res.message);
      load();
    } catch (e) { toast.error(getErrorMessage(e, 'Could not save marks')); }
    finally { setSaving(false); }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="card p-5">
        <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto]">
          <SubjectSelect subjects={subjects} value={subjectId} onChange={setSubjectId} />
          <div>
            <label htmlFor="exam" className="label">Exam</label>
            <select id="exam" className="input" value={examType} onChange={(e) => setExamType(e.target.value)}>{EXAM_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          </div>
          <div>
            <label htmlFor="max" className="label">Out of</label>
            <input id="max" type="number" min="1" max="1000" className="input w-24" value={max} onChange={(e) => setMax(e.target.value)} />
          </div>
        </div>
        {!loadingSubjects && !subjects.length && <p className="mt-3 text-sm text-muted">No subjects are assigned to you yet. Ask the administrator to assign one.</p>}
      </div>

      {subjectId && (loading ? <div className="card p-6"><div className="skeleton h-48 w-full" /></div> : sheet && (
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 p-4">
            <p className="font-bold">{sheet.subject.subject_code} · {examType}</p>
            <p className="text-sm text-muted">{stats.entered} of {sheet.students.length} entered{stats.avg !== null && <> · class average <b className="text-ink">{stats.avg.toFixed(1)}</b> / {maxNum}</>}</p>
          </div>
          {sheet.students.length === 0 ? (
            <p className="border-t p-8 text-center text-sm text-muted" style={{ borderColor: 'var(--border)' }}>No active students in this class (same department and year as the subject).</p>
          ) : (
            <ul>
              {sheet.students.map((s) => (
                <li key={s.id} className="row flex items-center gap-3 px-4 py-2.5">
                  <Avatar name={s.full_name} src={s.profile_photo} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.full_name}</p>
                    <p className="text-xs text-muted">{s.student_id}</p>
                  </div>
                  <input type="number" inputMode="decimal" step="0.5" min="0" max={maxNum} aria-label={`Marks for ${s.full_name}`}
                    className={`input !w-24 text-right ${invalid(values[s.id]) ? 'input-error' : ''}`} value={values[s.id] ?? ''} placeholder="—"
                    onChange={(e) => setValues((v) => ({ ...v, [s.id]: e.target.value }))} />
                  <span className="w-12 text-sm text-muted">/ {maxNum || '?'}</span>
                </li>
              ))}
            </ul>
          )}
          {sheet.students.length > 0 && (
            <div className="flex items-center justify-between gap-3 border-t p-4" style={{ borderColor: 'var(--border)' }}>
              <p className="text-xs text-muted">Leave a box empty to keep that student without a mark.</p>
              <button className="btn-primary" onClick={save} disabled={saving || anyInvalid}>{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save marks</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

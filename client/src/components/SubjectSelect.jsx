import { ordinal } from '../utils/format';

export default function SubjectSelect({ subjects, value, onChange, id = 'subject' }) {
  return (
    <div>
      <label htmlFor={id} className="label">Subject</label>
      <select id={id} className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose a subject…</option>
        {subjects.map((s) => <option key={s.id} value={s.id}>{s.subject_code} – {s.subject_name} ({s.department_code}, {ordinal(s.year_of_study)} year)</option>)}
      </select>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Award, BookOpen, CalendarCheck, CheckCircle2, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import WelcomeHero from '../components/WelcomeHero';
import useSubjects from '../hooks/useSubjects';
import { useAuth } from '../context/AuthContext';
import { ordinal } from '../utils/format';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { subjects, loading } = useSubjects();
  const pending = subjects.filter((s) => s.student_count > 0 && s.marked_today === 0);

  return (
    <div className="space-y-6">
      <WelcomeHero title={`Hello, ${user.name.split(' ')[0]}!`} subtitle={`${user.designation ? `${user.designation} · ` : ''}${user.teacher_id || 'Teacher'}`}>
        <Link to="/attendance" className="btn-primary"><CalendarCheck className="h-4 w-4" /> Take attendance</Link>
        <Link to="/marks" className="btn-ghost"><Award className="h-4 w-4" /> Enter marks</Link>
      </WelcomeHero>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={BookOpen} label="My subjects" value={subjects.length} loading={loading} tone={1} />
        <StatCard icon={Users} label="Students taught" value={subjects.reduce((a, s) => a + s.student_count, 0)} loading={loading} tone={2} />
        <StatCard icon={CalendarCheck} label="Not marked today" value={pending.length} loading={loading} hint="subjects without attendance" tone={4} />
      </div>

      <section className="card overflow-hidden">
        <h3 className="section-title p-5 pb-3">My subjects</h3>
        {!loading && !subjects.length && <p className="border-t p-8 text-center text-sm text-muted" style={{ borderColor: 'var(--border)' }}>No subjects are assigned to you yet. Ask the administrator.</p>}
        <ul>
          {subjects.map((s) => (
            <li key={s.id} className="row flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-semibold">{s.subject_name} <span className="text-sm font-normal text-muted">{s.subject_code}</span></p>
                <p className="text-xs text-muted">{s.department_code} · {ordinal(s.year_of_study)} year · {s.student_count} students · {s.sessions_taken} classes held</p>
              </div>
              <div className="flex items-center gap-2">
                {s.marked_today > 0 && <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: '#2a9d8f' }}><CheckCircle2 className="h-4 w-4" /> Marked today</span>}
                <Link to="/attendance" className="btn-ghost !py-2"><CalendarCheck className="h-4 w-4" /> Attendance</Link>
                <Link to="/marks" className="btn-ghost !py-2"><Award className="h-4 w-4" /> Marks</Link>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

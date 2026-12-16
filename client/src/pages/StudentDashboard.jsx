import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, CalendarCheck, CreditCard } from 'lucide-react';
import StatCard from '../components/StatCard';
import WelcomeHero from '../components/WelcomeHero';
import ProgressBar from '../components/ProgressBar';
import { getMyAttendance, getMyMarks, getMyProfile } from '../services/meService';
import { useAuth } from '../context/AuthContext';
import { ordinal } from '../utils/format';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [d, setD] = useState({ loading: true });
  useEffect(() => {
    Promise.all([getMyProfile(), getMyAttendance(), getMyMarks()])
      .then(([profile, attendance, marks]) => setD({ profile, attendance, marks }))
      .catch(() => setD({ error: true }));
  }, []);

  const { profile, attendance, marks } = d;
  const avg = marks && marks.length ? marks.reduce((a, m) => a + (m.marks_obtained / m.max_marks) * 100, 0) / marks.length : null;
  const low = attendance?.subjects.filter((s) => s.percent !== null && s.percent < 75) || [];

  return (
    <div className="space-y-6">
      <WelcomeHero title={`Hello, ${user.name.split(' ')[0]}!`} subtitle={profile ? `${profile.course} · ${ordinal(profile.year_of_study)} year · ${profile.department_name}` : 'Loading your details…'}>
        <Link to="/id-card" className="btn-primary"><CreditCard className="h-4 w-4" /> My ID card</Link>
        <Link to="/marks" className="btn-ghost"><Award className="h-4 w-4" /> My marks</Link>
      </WelcomeHero>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={CalendarCheck} tone={2} label="Overall attendance" value={attendance?.overall ?? 0} suffix="%" loading={d.loading || !attendance} hint={attendance && attendance.overall === null ? 'Nothing recorded yet' : undefined} />
        <StatCard icon={Award} tone={1} label="Average marks" value={avg === null ? 0 : Math.round(avg)} suffix="%" loading={d.loading || !marks} hint={marks && !marks.length ? 'No marks entered yet' : undefined} />
        <StatCard icon={BookOpen} tone={3} label="Subjects" value={attendance?.subjects.length ?? 0} loading={d.loading || !attendance} />
      </div>

      {low.length > 0 && (
        <section className="card border-l-4 p-5" style={{ borderLeftColor: '#c2543a' }}>
          <h3 className="font-bold">Attendance below 75%</h3>
          <ul className="mt-2 space-y-1 text-sm">{low.map((s) => <li key={s.id}>{s.subject_name}: <b style={{ color: '#c2543a' }}>{s.percent}%</b></li>)}</ul>
        </section>
      )}

      {attendance?.subjects.length > 0 && (
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between"><h3 className="section-title">Attendance by subject</h3><Link to="/attendance" className="text-sm font-semibold text-brand hover:underline">Details</Link></div>
          <div className="space-y-4">
            {attendance.subjects.map((s) => (
              <div key={s.id}>
                <div className="mb-1 flex justify-between text-sm"><span className="font-semibold">{s.subject_name}</span><span className="text-muted">{s.percent}%</span></div>
                <ProgressBar percent={s.percent} />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[['/profile', 'My profile', 'See all your details'], ['/marks', 'My marks', 'Every exam, by subject'], ['/id-card', 'My ID card', 'View and print']].map(([to, t, sub]) => (
          <Link key={to} to={to} className="card card-hover flex items-center gap-3 p-4">
            <CreditCard className="h-5 w-5 text-brand" /><span><b className="block text-sm">{t}</b><span className="text-xs text-muted">{sub}</span></span>
          </Link>
        ))}
      </div>
    </div>
  );
}

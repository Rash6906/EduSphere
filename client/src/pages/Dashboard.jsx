import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, BookOpen, Building2, CreditCard, GraduationCap, Lightbulb, UserPlus, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import WelcomeHero from '../components/WelcomeHero';
import { useAuth } from '../context/AuthContext';
import ChartCard, { CHART_COLORS, useChartTheme } from '../components/ChartCard';
import Avatar from '../components/Avatar';
import StatusBadge from '../components/StatusBadge';
import * as dash from '../services/dashboardService';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';
import { formatMonth } from '../utils/format';

export default function Dashboard() {
  const toast = useToast();
  const { user } = useAuth();
  const t = useChartTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dash.getStats(), dash.getDepartmentStats(), dash.getGenderStats(), dash.getAdmissionTrends(), dash.getRecentStudents(6)])
      .then(([stats, departments, gender, trends, recent]) => setData({ stats, departments, gender, trends: trends.map((x) => ({ ...x, label: formatMonth(x.month) })), recent }))
      .catch((e) => toast.error(getErrorMessage(e, 'Could not load the dashboard')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = data?.stats;
  const cards = [
    { label: 'Total Students', value: s?.totalStudents, icon: Users, tone: 1, hint: s ? `${s.activeStudents} active · ${s.inactiveStudents} inactive` : undefined },
    { label: 'Teachers', value: s?.totalTeachers, icon: GraduationCap, tone: 2 },
    { label: 'Subjects', value: s?.totalSubjects, icon: BookOpen, tone: 3 },
    { label: 'Departments', value: s?.totalDepartments, icon: Building2, tone: 4 },
  ];
  const quick = [
    { to: '/students/new', label: 'Add Student', icon: UserPlus, tone: 1 },
    { to: '/students', label: 'View Students', icon: Users, tone: 2 },
    { to: '/id-cards', label: 'Print ID Cards', icon: CreditCard, tone: 3 },
    { to: '/analytics', label: 'View Reports', icon: BarChart3, tone: 4 },
  ];

  return (
    <div className="space-y-6">
      <WelcomeHero title={`Welcome back, ${user.name.split(' ')[0]}!`} subtitle="Manage students. Build a better future.">
        <Link to="/students/new" className="btn-primary"><UserPlus className="h-4 w-4" /> Add student</Link>
        <Link to="/analytics" className="btn-ghost">View reports</Link>
      </WelcomeHero>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => <StatCard key={c.label} {...c} value={c.value ?? 0} loading={loading} />)}
      </div>

      <section>
        <h3 className="section-title mb-3">Quick actions</h3>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {quick.map(({ to, label, icon: Icon, tone }) => (
            <Link key={to} to={to} className={`tile tone-${tone} flex items-center gap-3 rounded-2xl p-3.5 text-sm font-bold transition duration-200 hover:-translate-y-0.5`}>
              <span className="tile-icon flex h-10 w-10 items-center justify-center rounded-xl"><Icon className="h-5 w-5" /></span>{label}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard title="Students by department" subtitle="Enrolment across departments" loading={loading} empty={!data?.departments.some((d) => d.students)} className="xl:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data?.departments} margin={{ left: -16, right: 8 }}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="code" tick={{ fill: t.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: t.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip {...t.tooltip} />
              <Bar dataKey="students" name="Students" fill={t.colors[0]} radius={[8, 8, 0, 0]} maxBarSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Students by gender" subtitle="Share of each gender" loading={loading} empty={!data?.gender.length}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data?.gender} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={4} stroke="none">
                {data?.gender.map((_, i) => <Cell key={i} fill={t.colors[i % t.colors.length]} />)}
              </Pie>
              <Tooltip {...t.tooltip} />
              <Legend wrapperStyle={{ color: t.axis, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Admission trends" subtitle="New admissions per month (latest 12 months with admissions)" loading={loading} empty={!data?.trends.length} height={260}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data?.trends} margin={{ left: -16, right: 8 }}>
            <CartesianGrid stroke={t.grid} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: t.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: t.axis, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip {...t.tooltip} />
            <Area type="monotone" dataKey="students" name="Admissions" stroke={t.colors[1]} strokeWidth={2.5} fill={t.colors[1]} fillOpacity={0.16} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <h3 className="section-title">Recently added students</h3>
          <Link to="/students" className="text-sm font-semibold text-brand hover:underline ">View all</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse">
            <thead><tr><th className="th">Student</th><th className="th">Student ID</th><th className="th">Department</th><th className="th">Email</th><th className="th">Status</th></tr></thead>
            <tbody>
              {loading && Array.from({ length: 5 }).map((_, i) => <tr key={i} className="row">{Array.from({ length: 5 }).map((__, j) => <td key={j} className="td"><div className="skeleton h-5 w-28" /></td>)}</tr>)}
              {data?.recent.map((r) => (
                <tr key={r.id} className="row">
                  <td className="td"><Link to={`/students/${r.id}`} className="flex items-center gap-3 font-semibold hover:text-brand"><Avatar name={r.full_name} src={r.profile_photo} size={36} />{r.full_name}</Link></td>
                  <td className="td font-semibold text-brand">{r.student_id}</td>
                  <td className="td">{r.department_name}</td>
                  <td className="td text-muted">{r.email}</td>
                  <td className="td"><StatusBadge status={r.status} /></td>
                </tr>
              ))}
              {!loading && !data?.recent.length && <tr><td colSpan={5} className="td py-10 text-center text-muted">No students yet. Add your first student to see them here.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card flex items-center gap-4 p-5">
        <span className="tile-icon tone-4 tile flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"><Lightbulb className="h-6 w-6" /></span>
        <p className="text-sm font-semibold sm:text-base">“Education is the key to a brighter future.”</p>
      </section>
    </div>
  );
}

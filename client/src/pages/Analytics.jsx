import { useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Building2, UserCheck, UserX, Users } from 'lucide-react';
import StatCard from '../components/StatCard';
import ChartCard, { CHART_COLORS, useChartTheme } from '../components/ChartCard';
import * as dash from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatMonth } from '../utils/format';

export default function Analytics() {
  const toast = useToast();
  const t = useChartTheme();
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([dash.getStats(), dash.getDepartmentStats(), dash.getGenderStats(), dash.getYearStats(), dash.getAdmissionTrends()])
      .then(([stats, departments, gender, years, trends]) => setD({ stats, departments, gender, years, trends: trends.map((x) => ({ ...x, label: formatMonth(x.month) })) }))
      .catch((e) => toast.error(getErrorMessage(e, 'Could not load analytics')))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const s = d?.stats;
  const status = s ? [{ name: 'Active', value: s.activeStudents }, { name: 'Inactive', value: s.inactiveStudents }] : [];
  const axis = { tick: { fill: t.axis, fontSize: 12 }, axisLine: false, tickLine: false };
  const total = s?.totalStudents || 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={s?.totalStudents ?? 0} icon={Users} loading={loading} />
        <StatCard label="Active" value={s?.activeStudents ?? 0} icon={UserCheck} loading={loading} />
        <StatCard label="Inactive" value={s?.inactiveStudents ?? 0} icon={UserX} loading={loading} />
        <StatCard label="Departments" value={s?.totalDepartments ?? 0} icon={Building2} loading={loading} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Department-wise students" loading={loading} empty={!total}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d?.departments} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid stroke={t.grid} horizontal={false} />
              <XAxis type="number" allowDecimals={false} {...axis} />
              <YAxis type="category" dataKey="code" width={56} {...axis} />
              <Tooltip {...t.tooltip} />
              <Bar dataKey="students" name="Students" radius={[0, 8, 8, 0]} maxBarSize={26}>
                {d?.departments.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Gender distribution" loading={loading} empty={!total}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={d?.gender} dataKey="value" nameKey="name" outerRadius="80%" paddingAngle={3} stroke="none" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {d?.gender.map((_, i) => <Cell key={i} fill={t.colors[i % t.colors.length]} />)}
              </Pie>
              <Tooltip {...t.tooltip} />
              <Legend wrapperStyle={{ color: t.axis, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Year-wise distribution" loading={loading} empty={!total}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d?.years} margin={{ left: -16, right: 8 }}>
              <CartesianGrid stroke={t.grid} vertical={false} />
              <XAxis dataKey="year" {...axis} />
              <YAxis allowDecimals={false} {...axis} />
              <Tooltip {...t.tooltip} />
              <Bar dataKey="students" name="Students" fill={t.colors[0]} radius={[8, 8, 0, 0]} maxBarSize={52} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Active vs inactive" loading={loading} empty={!total}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={status} dataKey="value" nameKey="name" innerRadius="55%" outerRadius="80%" paddingAngle={4} stroke="none">
                <Cell fill="#2a9d8f" /><Cell fill="#c2543a" />
              </Pie>
              <Tooltip {...t.tooltip} />
              <Legend wrapperStyle={{ color: t.axis, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Admission trends" subtitle="New admissions per month (latest 12 months with admissions)" loading={loading} empty={!d?.trends.length} height={260}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={d?.trends} margin={{ left: -16, right: 8 }}>
            <CartesianGrid stroke={t.grid} vertical={false} />
            <XAxis dataKey="label" {...axis} />
            <YAxis allowDecimals={false} {...axis} />
            <Tooltip {...t.tooltip} />
            <Area type="monotone" dataKey="students" name="Admissions" stroke={t.colors[0]} strokeWidth={2.5} fill={t.colors[0]} fillOpacity={0.14} />
          </AreaChart>
        </ResponsiveContainer>
      </ChartCard>

      <section className="card overflow-hidden">
        <h3 className="p-5 text-base font-bold">Department summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead><tr><th className="th">Department</th><th className="th">Code</th><th className="th">Students</th><th className="th">Share</th></tr></thead>
            <tbody>
              {d?.departments.map((x) => (
                <tr key={x.id} className="row">
                  <td className="td font-semibold">{x.name}</td>
                  <td className="td text-muted">{x.code}</td>
                  <td className="td">{x.students}</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-32 overflow-hidden rounded-full" style={{ background: 'var(--hover)' }}><div className="h-full rounded-full" style={{ width: `${total ? (x.students / total) * 100 : 0}%`, background: '#2f6fb3' }} /></div>
                      <span className="text-xs text-muted">{total ? ((x.students / total) * 100).toFixed(1) : 0}%</span>
                    </div>
                  </td>
                </tr>
              ))}
              {loading && <tr><td colSpan={4} className="td"><div className="skeleton h-6 w-full" /></td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

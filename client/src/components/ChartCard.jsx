import { useTheme } from '../context/ThemeContext';

// Series colours per colour theme. SVG attributes can't reliably read CSS variables, so charts read these.
const SERIES = {
  purple: ['#7c52e6', '#ee6fae', '#2fb98f', '#f5a65b'],
  blue: ['#2477e6', '#1bb5d3', '#5b6cf0', '#2fb98f'],
};
export const CHART_COLORS = SERIES.purple;

export function useChartTheme() {
  const { theme, palette } = useTheme();
  const dark = theme === 'dark';
  return {
    colors: SERIES[palette] || SERIES.purple,
    axis: dark ? '#a9a3c8' : '#6f6a8d',
    grid: dark ? 'rgba(167,139,250,.16)' : 'rgba(76,44,170,.10)',
    tooltip: {
      contentStyle: {
        background: dark ? '#1e183a' : '#ffffff',
        border: `1px solid ${dark ? 'rgba(167,139,250,.25)' : 'rgba(110,80,200,.18)'}`,
        borderRadius: 12,
        color: dark ? '#ede9ff' : '#1d1640',
        boxShadow: '0 10px 28px -8px rgba(60,30,150,.3)',
        fontSize: 13,
      },
      itemStyle: { color: dark ? '#ede9ff' : '#1d1640' },
      labelStyle: { fontWeight: 700 },
    },
  };
}

export default function ChartCard({ title, subtitle, loading, empty, children, className = '', height = 280 }) {
  return (
    <section className={`card p-5 ${className}`}>
      <h3 className="section-title">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
      <div className="mt-4 w-full" style={{ height }}>
        {loading ? <div className="skeleton h-full w-full" /> : empty ? (
          <div className="flex h-full items-center justify-center text-sm text-muted">No data to display yet</div>
        ) : children}
      </div>
    </section>
  );
}

import useCountUp from '../hooks/useCountUp';

// tone 1-4 picks one of the four soft tints from the active colour theme
export default function StatCard({ icon: Icon, label, value, loading, suffix = '', hint, tone = 1 }) {
  const shown = useCountUp(loading ? 0 : value);
  return (
    <div className={`tile tone-${tone} rounded-2xl p-5 transition duration-200 hover:-translate-y-0.5`}>
      <span className="tile-icon flex h-11 w-11 items-center justify-center rounded-xl"><Icon className="h-5 w-5" /></span>
      <p className="mt-4 text-sm font-semibold text-muted">{label}</p>
      {loading ? <div className="skeleton mt-2 h-9 w-20" /> : <p className="mt-0.5 text-3xl font-extrabold tabular-nums">{shown.toLocaleString()}{suffix}</p>}
      {hint && !loading && <p className="mt-1 text-xs font-medium text-muted">{hint}</p>}
    </div>
  );
}

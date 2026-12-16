// Colour changes with the value: red under 60, amber under 75, green from 75
export default function ProgressBar({ percent, low = 75 }) {
  const p = Math.max(0, Math.min(100, percent ?? 0));
  const color = p >= low ? '#2a9d8f' : p >= 60 ? '#e08a1e' : '#c2543a';
  return (
    <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: 'var(--hover)' }} role="progressbar" aria-valuenow={Math.round(p)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full" style={{ width: `${p}%`, background: color }} />
    </div>
  );
}

export default function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-lg p-3" style={{ background: 'var(--hover)' }}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-muted">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold">{value || '—'}</p>
      </div>
    </div>
  );
}

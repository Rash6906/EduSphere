import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, total, limit, onPage }) {
  if (!total) return null;
  const from = (page - 1) * limit + 1;
  const to = Math.min(page * limit, total);

  const pages = [];
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  for (let p = start; p <= Math.min(totalPages, start + 4); p++) pages.push(p);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3 sm:flex-row" style={{ borderColor: 'var(--border)' }}>
      <p className="text-xs text-muted">Showing <b className="text-ink">{from}–{to}</b> of <b className="text-ink">{total}</b> students</p>
      <nav className="flex items-center gap-1" aria-label="Pagination">
        <button className="icon-btn !h-9 !w-9" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
        {pages.map((p) => (
          <button key={p} onClick={() => onPage(p)} aria-current={p === page ? 'page' : undefined}
            className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${p === page ? 'text-white dark:text-slate-900' : 'text-ink hover:bg-[var(--hover)]'}`}
            style={p === page ? { background: 'linear-gradient(135deg, var(--grad-to), var(--grad-from))' } : undefined}>
            {p}
          </button>
        ))}
        <button className="icon-btn !h-9 !w-9" disabled={page >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
      </nav>
    </div>
  );
}

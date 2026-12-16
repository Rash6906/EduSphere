import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ open, title, onClose, children, maxWidth = 'max-w-xl' }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="ed-modal-layer fixed inset-0 z-[100] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="ed-modal-backdrop fixed inset-0 bg-slate-950/60 backdrop-blur-md" />
      <div className="relative z-[101] flex min-h-full items-start justify-center px-3 pb-6 pt-20 sm:items-center sm:px-6 sm:py-8">
        <div
          ref={ref}
          tabIndex={-1}
          className={`ed-modal-panel card relative flex max-h-[calc(100dvh-6rem)] w-full flex-col overflow-hidden outline-none ${maxWidth}`}
          style={{ background: 'var(--card-strong)' }}
        >
          <div className="ed-modal-heading sticky top-0 z-10 flex shrink-0 items-center justify-between gap-4 border-b px-5 py-4 sm:px-7" style={{ background: 'var(--card-strong)', borderColor: 'var(--border)' }}>
            <div className="min-w-0">
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[.18em] text-brand">EduSphere workspace</p>
              <h2 className="truncate text-lg font-bold sm:text-xl">{title}</h2>
            </div>
            <button type="button" onClick={onClose} className="icon-btn shrink-0" aria-label="Close dialog"><X className="h-5 w-5" /></button>
          </div>
          <div className="ed-modal-content min-h-0 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

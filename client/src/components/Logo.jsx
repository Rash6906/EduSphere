// Graduation-cap mark. variant "solid": gradient tile (light backgrounds). variant "glass": translucent tile (on the gradient sidebar).
export function CapIcon({ size = 24, color = '#fff' }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} fill="none" aria-hidden="true">
      <path d="M24 7 45 18 24 29 3 18Z" fill={color} />
      <path d="M11.5 24.2v8.3c0 3.2 5.6 6 12.5 6s12.5-2.8 12.5-6v-8.3L24 30.6Z" fill={color} opacity=".78" />
      <path d="M42 19.5v12" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="42" cy="34" r="2.3" fill={color} />
    </svg>
  );
}

export default function Logo({ size = 40, variant = 'solid' }) {
  const style = variant === 'glass'
    ? { width: size, height: size, background: 'rgba(255,255,255,.18)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.28)' }
    : { width: size, height: size, background: 'linear-gradient(135deg, var(--grad-to), var(--grad-from))', boxShadow: '0 8px 18px -8px rgb(var(--primary-rgb) / .8)' };
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-2xl" style={style} aria-hidden="true">
      <CapIcon size={size * 0.58} />
    </span>
  );
}

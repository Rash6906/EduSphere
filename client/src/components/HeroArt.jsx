// Decorative illustration for the welcome banners: a graduation cap on a stack of books with a few leaves.
// Colours come from CSS variables, so it follows the active colour theme.
export default function HeroArt({ className = '' }) {
  return (
    <svg viewBox="0 0 360 240" className={className} fill="none" aria-hidden="true">
      {/* leaves */}
      <g style={{ fill: 'rgb(var(--primary-rgb) / .22)' }}>
        <path d="M44 214C30 170 40 120 78 84c10 46 2 96-34 130Z" />
        <path d="M84 222C80 186 96 150 128 128c6 38-6 74-44 94Z" />
        <path d="M318 208c14-40 6-84-22-116-12 38-6 82 22 116Z" />
        <path d="M290 222c2-30-10-58-34-76-8 30 0 60 34 76Z" />
      </g>
      <g style={{ stroke: 'rgb(var(--primary-rgb) / .35)' }} strokeWidth="2" strokeLinecap="round">
        <path d="M44 214C52 170 62 130 78 90" />
        <path d="M318 208c-6-36-14-70-22-114" />
      </g>
      {/* books */}
      <rect x="86" y="170" width="190" height="34" rx="8" style={{ fill: 'var(--grad-from)' }} />
      <rect x="96" y="178" width="170" height="6" rx="3" fill="#fff" opacity=".35" />
      <rect x="104" y="136" width="170" height="34" rx="8" style={{ fill: 'var(--primary)' }} />
      <rect x="114" y="144" width="150" height="6" rx="3" fill="#fff" opacity=".4" />
      <rect x="96" y="102" width="176" height="34" rx="8" fill="#f4c76a" />
      <rect x="106" y="110" width="156" height="6" rx="3" fill="#fff" opacity=".55" />
      {/* cap */}
      <path d="M142 70v26c0 14 18 24 40 24s40-10 40-24V70Z" style={{ fill: 'var(--grad-from)' }} />
      <path d="M182 22 270 58 182 94 94 58Z" style={{ fill: 'var(--grad-from)' }} />
      <path d="M182 22 270 58 182 94 94 58Z" fill="#fff" opacity=".1" />
      <path d="M182 94 270 58v6l-88 36Z" fill="#000" opacity=".16" />
      <path d="M182 58 262 66v34" stroke="#f4c76a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="262" cy="104" r="5" fill="#f4c76a" />
      <path d="M262 104v14" stroke="#f4c76a" strokeWidth="4" strokeLinecap="round" />
      {/* sparkles */}
      <g style={{ fill: 'rgb(var(--accent-rgb))' }}>
        <path d="M312 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" opacity=".85" />
        <path d="M48 58l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" opacity=".6" />
      </g>
    </svg>
  );
}

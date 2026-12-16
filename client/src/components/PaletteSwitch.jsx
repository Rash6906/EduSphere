import { useTheme } from '../context/ThemeContext';

const OPTIONS = [
  { id: 'purple', label: 'Purple theme', from: '#7c52e6', to: '#f06ab0' },
  { id: 'blue', label: 'Blue theme', from: '#2477e6', to: '#19c3b1' },
];

// Two round swatches: pick the colour theme of the whole app
export default function PaletteSwitch() {
  const { palette, setPalette } = useTheme();
  return (
    <div className="flex items-center gap-1 rounded-xl p-1" style={{ background: 'var(--card-strong)', border: '1px solid var(--border)' }} role="radiogroup" aria-label="Colour theme">
      {OPTIONS.map((o) => (
        <button key={o.id} role="radio" aria-checked={palette === o.id} aria-label={o.label} title={o.label} onClick={() => setPalette(o.id)}
          className="flex h-8 w-8 items-center justify-center rounded-lg transition hover:bg-[var(--hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          style={palette === o.id ? { background: 'var(--primary-soft)' } : undefined}>
          <span className="block h-4 w-4 rounded-full" style={{ background: `linear-gradient(135deg, ${o.from}, ${o.to})`, boxShadow: palette === o.id ? '0 0 0 2px var(--card-strong), 0 0 0 3.5px var(--primary)' : 'none' }} />
        </button>
      ))}
    </div>
  );
}

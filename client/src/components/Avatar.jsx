import { useState } from 'react';
import { photoUrl } from '../services/api';
import { initials } from '../utils/format';

export default function Avatar({ name, src, size = 40, className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = photoUrl(src);
  const style = { width: size, height: size, fontSize: size * 0.38 };
  if (url && !failed) {
    return <img src={url} alt={name} onError={() => setFailed(true)} style={style} className={`shrink-0 rounded-full object-cover ring-2 ring-white/70 dark:ring-white/10 ${className}`} />;
  }
  return (
    <span style={{ ...style, background: 'linear-gradient(135deg, rgb(var(--primary-rgb) / .22), rgb(var(--accent-rgb) / .22))', color: 'var(--primary)' }} className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${className}`} aria-label={name}>
      {initials(name)}
    </span>
  );
}

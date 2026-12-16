// Code 39 barcode drawn as SVG (no library needed). Supports 0-9, A-Z, "-", "." and space; anything else becomes "-".
// Each pattern lists 9 elements: bar, space, bar, space, ... (n = narrow, w = wide).
const P = {
  0: 'nnnwwnwnn', 1: 'wnnwnnnnw', 2: 'nnwwnnnnw', 3: 'wnwwnnnnn', 4: 'nnnwwnnnw', 5: 'wnnwwnnnn', 6: 'nnwwwnnnn', 7: 'nnnwnnwnw', 8: 'wnnwnnwnn', 9: 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn', G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn',
  K: 'wnnnnnnww', L: 'nnwnnnnww', M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn', S: 'nnwnnnwwn', T: 'nnnnwnwwn',
  U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw', Y: 'wwnnwnnnn', Z: 'nwwnwnnnn',
  '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
};

export default function Barcode({ value, color = '#1d1640', className, style }) {
  const clean = String(value || '').toUpperCase().replace(/[^0-9A-Z\-. ]/g, '-');
  const chars = ['*', ...clean.split(''), '*'];
  const rects = [];
  let x = 0;
  chars.forEach((ch, ci) => {
    P[ch].split('').forEach((w, i) => {
      const width = w === 'w' ? 3 : 1;
      if (i % 2 === 0) rects.push(<rect key={`${ci}-${i}`} x={x} y="0" width={width} height="10" fill={color} />);
      x += width;
    });
    x += 1; // narrow gap between characters
  });
  return (
    <svg viewBox={`0 0 ${x - 1} 10`} preserveAspectRatio="none" className={className} style={style} role="img" aria-label={`Barcode for ${clean}`}>{rects}</svg>
  );
}

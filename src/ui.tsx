import type { ReactNode } from 'react';

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function Bar({ value, max, tone = 'ind' }: { value: number; max: number; tone?: 'ind' | 'coral' | 'ok' }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="track" role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className={`fill ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Rating({ id, label, value, onChange, min = 0, max = 10 }: {
  id: string; label: string; value: number | undefined; onChange: (v: number) => void; min?: number; max?: number;
}) {
  return (
    <div className="rating">
      <label htmlFor={id}>{label}: <b>{value ?? '–'}</b></label>
      <input id={id} type="range" min={min} max={max} value={value ?? Math.round((min + max) / 2)}
        onChange={e => onChange(Number(e.target.value))} />
    </div>
  );
}

export function Field({ id, label, value, onChange, rows = 2 }: {
  id: string; label: string; value: string; onChange: (v: string) => void; rows?: number;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} rows={rows} value={value} onChange={e => onChange(e.target.value)} />
    </div>
  );
}

export interface Series { name: string; points: { x: string; y: number }[]; max: number }

/** Small line chart: one line per series, x = dates, y scaled to each series' max. */
export function LineChart({ series, height = 180 }: { series: Series[]; height?: number }) {
  const W = 640, H = height, pad = 32;
  const xs = [...new Set(series.flatMap(s => s.points.map(p => p.x)))].sort();
  if (xs.length < 2) return <p className="muted">Two or more entries are needed to draw a trend.</p>;
  const X = (x: string) => pad + (xs.indexOf(x) / (xs.length - 1)) * (W - pad * 2);
  const Y = (y: number, max: number) => H - pad - (y / max) * (H - pad * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label={series.map(s => s.name).join(', ') + ' over time'}>
      {[0, 0.5, 1].map(f => <line key={f} x1={pad} x2={W - pad} y1={pad + f * (H - pad * 2)} y2={pad + f * (H - pad * 2)} className="grid" />)}
      {series.map((s, i) => (
        <g key={s.name} className={`s${i}`}>
          <polyline fill="none" strokeWidth="2.5" points={s.points.map(p => `${X(p.x)},${Y(p.y, s.max)}`).join(' ')} />
          {s.points.map(p => <circle key={p.x} cx={X(p.x)} cy={Y(p.y, s.max)} r="4" />)}
          {s.points.length > 0 && (() => { const l = s.points[s.points.length - 1]; return (
            <text x={Math.min(X(l.x) + 8, W - 4)} y={Y(l.y, s.max) - 8} textAnchor={X(l.x) > W - 120 ? 'end' : 'start'}>{s.name}: {l.y}</text>
          ); })()}
        </g>
      ))}
      <text x={pad} y={H - 8} className="axis">{xs[0]}</text>
      <text x={W - pad} y={H - 8} textAnchor="end" className="axis">{xs[xs.length - 1]}</text>
    </svg>
  );
}

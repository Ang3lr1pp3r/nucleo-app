import { useId } from 'react';
import { fmtNum } from './ui';

/** Línea con área, mínimo y máximo marcados y el último punto resaltado. */
export function LineSpark({ values, unit, startLabel, endLabel }: { values: number[]; unit: string; startLabel: string; endLabel: string }) {
  const gid = useId().replace(/:/g, '');
  if (values.length < 2) return null;
  const w = 320;
  const h = 104;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = (max - min) * 0.15 || 1;
  const lo = min - pad;
  const hi = max + pad;
  const X = (i: number) => 6 + (i * (w - 50)) / (values.length - 1);
  const Y = (v: number) => 8 + ((hi - v) / (hi - lo)) * (h - 30);
  const pts = values.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`);
  const last = values.length - 1;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto mt-3" role="img" aria-label={`De ${fmtNum(values[0])} a ${fmtNum(values[last])} ${unit}`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--accent)" stopOpacity="0.3" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[max, min].map((v) => (
        <g key={v}>
          <line x1="6" x2={w - 44} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeDasharray="3 4" />
          <text x={w - 40} y={Y(v) + 3} fontSize="10" fill="var(--dim)">
            {fmtNum(v)}
          </text>
        </g>
      ))}
      <path d={`M${pts[0]} L${pts.join(' L')} L${X(last)},${h - 20} L${X(0)},${h - 20}Z`} fill={`url(#${gid})`} />
      <polyline points={pts.join(' ')} fill="none" stroke="var(--accent-text)" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={X(last)} cy={Y(values[last])} r="4.5" fill="var(--accent)" stroke="var(--surface)" strokeWidth="2" />
      <text x="6" y={h - 4} fontSize="10" fill="var(--dim)">
        {startLabel}
      </text>
      <text x={w - 44} y={h - 4} fontSize="10" fill="var(--dim)" textAnchor="end">
        {endLabel}
      </text>
    </svg>
  );
}

/** Barras verticales con eje en múltiplos redondos. */
export function Bars({
  values,
  labels,
  highlightLast = true,
  format,
  target
}: {
  values: number[];
  labels: string[];
  highlightLast?: boolean;
  format: (v: number) => string;
  /** Línea de meta opcional. */
  target?: number;
}) {
  const W = 320;
  const H = 150;
  const rawMax = Math.max(1, ...values, target ?? 0);
  const mag = Math.pow(10, Math.floor(Math.log10(rawMax)));
  const max = Math.ceil(rawMax / mag) * mag;
  const left = 38;
  const slot = (W - left) / values.length;
  const bw = Math.min(34, slot - 10);
  const Y = (v: number) => 10 + (1 - v / max) * (H - 34);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label="Gráfico de barras">
      {[0, max / 2, max].map((v) => (
        <g key={v}>
          <line x1={left} x2={W} y1={Y(v)} y2={Y(v)} stroke="var(--line)" strokeDasharray={v ? '3 4' : undefined} />
          <text x={left - 6} y={Y(v) + 3} fontSize="10" fill="var(--dim)" textAnchor="end">
            {format(v)}
          </text>
        </g>
      ))}
      {target ? (
        <line x1={left} x2={W} y1={Y(target)} y2={Y(target)} stroke="var(--accent-text)" strokeWidth="1.5" strokeDasharray="5 4" />
      ) : null}
      {values.map((v, i) => {
        const x = left + i * slot + (slot - bw) / 2;
        const on = highlightLast && i === values.length - 1;
        return (
          <g key={i}>
            <rect x={x} y={Y(v)} width={bw} height={Math.max(0, Y(0) - Y(v))} rx="5" fill={on ? 'var(--accent)' : 'var(--accent-soft)'} />
            <text x={x + bw / 2} y={H - 6} fontSize="10" fill="var(--dim)" textAnchor="middle">
              {labels[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

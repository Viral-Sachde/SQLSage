"use client";

import { useState } from "react";

const ICONS: Record<string, string> = {
  overview: "M3 3h7v7H3zM14 3h7v4h-7zM14 11h7v10h-7zM3 14h7v7H3z",
  schema: "M6 5a2 2 0 1 0 0 .01M18 5a2 2 0 1 0 0 .01M12 19a2 2 0 1 0 0 .01M6 7v3a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M12 12v5",
  ask: "M4 5h16v11H9l-5 4z",
  advisor: "M12 3l8 4v5c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V7z M9 12l2 2 4-4",
  insights: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  copy: "M9 9h11v11H9zM5 15H4V4h11v1",
  check: "M5 12l5 5 9-10",
  refresh: "M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6",
  search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM21 21l-5-5",
  arrow: "M5 12h14M13 6l6 6-6 6",
  db: "M12 3c4.4 0 8 1.3 8 3v12c0 1.7-3.6 3-8 3s-8-1.3-8-3V6c0-1.7 3.6-3 8-3zM4 6c0 1.7 3.6 3 8 3s8-1.3 8-3M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3",
  lock: "M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3",
  x: "M6 6l12 12M18 6L6 18",
};

export function Icon({ name, size = 16 }: { name: keyof typeof ICONS | string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-icon"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1400);
        } catch {
          /* clipboard unavailable */
        }
      }}
      aria-label={done ? "Copied" : label}
    >
      <Icon name={done ? "check" : "copy"} size={14} />
      <span>{done ? "Copied" : label}</span>
    </button>
  );
}

export function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="stat">
      <span className="label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

export function Severity({ level }: { level: "high" | "medium" | "low" | "info" }) {
  return <span className={`sev sev-${level}`}>{level}</span>;
}

export function Evidence({ kind }: { kind: "measured" | "speculative" }) {
  return <span className={`evidence ev-${kind}`}>{kind === "measured" ? "Measured" : "Speculative"}</span>;
}

export function Provenance({ kind, confidence }: { kind: "verified" | "inferred"; confidence?: number }) {
  return (
    <span className={`prov prov-${kind}`}>
      {kind === "verified" ? "Verified" : `Inferred · ${Math.round((confidence ?? 0) * 100)}%`}
    </span>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={value === o.value ? "on" : ""} onClick={() => onChange(o.value)}>
          {o.label}
          {o.count !== undefined && <span className="count">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

const fmt = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
export const formatNumber = (n: number) => fmt.format(n);
export const formatCompact = (n: number) => compact.format(n);
export function formatBytes(b: number) {
  const u = ["B", "KB", "MB", "GB", "TB"];
  let i = 0;
  while (b >= 1024 && i < u.length - 1) (b /= 1024), i++;
  return `${b.toFixed(b >= 10 || i === 0 ? 0 : 1)} ${u[i]}`;
}

/** Single-series horizontal bars. Values are labeled at the bar tip; hover adds detail. */
export function BarList({ items, onSelect }: { items: { id: string; label: string; value: number; detail: string }[]; onSelect?: (id: string) => void }) {
  const max = Math.max(...items.map((i) => i.value), 1);
  const [hover, setHover] = useState<string | null>(null);
  return (
    <ul className="barlist">
      {items.map((it) => (
        <li key={it.id} onMouseEnter={() => setHover(it.id)} onMouseLeave={() => setHover(null)}>
          <button type="button" className="barlist-row" onClick={() => onSelect?.(it.id)} onFocus={() => setHover(it.id)} onBlur={() => setHover(null)}>
            <span className="barlist-label">{it.label}</span>
            <span className="barlist-track">
              <span className="barlist-bar" style={{ width: `${Math.max((it.value / max) * 100, 0.8)}%` }} />
              <span className="barlist-value">{formatCompact(it.value)}</span>
            </span>
          </button>
          {hover === it.id && (
            <span className="tooltip" role="tooltip">
              <b>{it.label}</b> {formatNumber(it.value)} rows · {it.detail}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Sparkline with crosshair and tooltip on hover. */
export function Sparkline({ data, format, width = 160, height = 44, labels }: { data: number[]; format: (n: number) => string; width?: number; height?: number; labels?: string[] }) {
  const [i, setI] = useState<number | null>(null);
  const pad = 5;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const x = (k: number) => pad + (k / (data.length - 1)) * (width - pad * 2);
  const y = (v: number) => height - pad - ((v - min) / (max - min || 1)) * (height - pad * 2 - 4);
  const d = data.map((v, k) => `${k ? "L" : "M"}${x(k).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = data.length - 1;
  const at = i ?? last;
  return (
    <div className="spark" onMouseLeave={() => setI(null)}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const k = Math.round(((e.clientX - r.left) / r.width) * (data.length - 1));
          setI(Math.min(Math.max(k, 0), last));
        }}
        role="img"
        aria-label={`Trend, latest ${format(data[last])}`}
      >
        <path d={`${d}L${x(last)},${height}L${x(0)},${height}Z`} className="spark-area" />
        <path d={d} className="spark-line" />
        {i !== null && <line x1={x(i)} x2={x(i)} y1={0} y2={height} className="spark-cross" />}
        <circle cx={x(at)} cy={y(data[at])} r="4" className="spark-dot" />
      </svg>
      {i !== null && (
        <span className="tooltip spark-tip" style={{ left: `${(x(i) / width) * 100}%` }}>
          {labels?.[i] ?? `Week ${i + 1}`} · <b>{format(data[i])}</b>
        </span>
      )}
    </div>
  );
}

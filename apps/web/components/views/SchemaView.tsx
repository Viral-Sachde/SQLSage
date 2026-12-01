"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { Relationship, Table } from "@sqlsage/shared";
import type { Ctx } from "../App";
import { ANSWERS } from "@/lib/answers";
import { Evidence, Icon, Provenance, Severity, formatBytes, formatNumber } from "../ui";

const W = 200;
const HEAD = 36;
const ROW = 22;
const PAD_B = 8;
const COL_GAP = 84;
const NODE_GAP = 28;
const MARGIN = 28;

const nodeHeight = (t: Table) => HEAD + t.columns.length * ROW + PAD_B;

interface Laid { pos: Map<string, { x: number; y: number; col: number }>; width: number; height: number }

/** Layered layout: BFS depth from the most connected table, barycentric ordering within columns. */
function layout(tables: Table[], rels: Relationship[]): Laid {
  const adj = new Map<string, Set<string>>(tables.map((t) => [t.id, new Set()]));
  for (const r of rels) adj.get(r.fromTable)?.add(r.toTable), adj.get(r.toTable)?.add(r.fromTable);
  const connected = tables.filter((t) => adj.get(t.id)!.size > 0);
  const isolated = tables.filter((t) => adj.get(t.id)!.size === 0);
  const depth = new Map<string, number>();
  const pending = [...connected].sort((a, b) => adj.get(b.id)!.size - adj.get(a.id)!.size);
  let base = 0;
  while (pending.some((t) => !depth.has(t.id))) {
    const root = pending.find((t) => !depth.has(t.id))!;
    depth.set(root.id, base);
    const q = [root.id];
    while (q.length) {
      const cur = q.shift()!;
      for (const n of adj.get(cur)!) if (!depth.has(n)) depth.set(n, depth.get(cur)! + 1), q.push(n);
    }
    base = Math.max(...depth.values()) + 1;
  }
  const maxDepth = depth.size ? Math.max(...depth.values()) : -1;
  isolated.forEach((t) => depth.set(t.id, maxDepth + 1));

  const cols: string[][] = [];
  for (const t of tables) (cols[depth.get(t.id)!] ??= []).push(t.id);
  const order = new Map<string, number>();
  cols.forEach((c, ci) => {
    if (ci > 0) {
      const bary = (id: string) => {
        const ns = [...adj.get(id)!].filter((n) => depth.get(n) === ci - 1);
        return ns.length ? ns.reduce((s, n) => s + order.get(n)!, 0) / ns.length : 99;
      };
      c.sort((a, b) => bary(a) - bary(b));
    }
    c.forEach((id, i) => order.set(id, i));
  });

  const byId = new Map(tables.map((t) => [t.id, t]));
  const colHeights = cols.map((c) => c.reduce((h, id) => h + nodeHeight(byId.get(id)!), 0) + (c.length - 1) * NODE_GAP);
  const maxH = Math.max(...colHeights, 0);
  const pos = new Map<string, { x: number; y: number; col: number }>();
  cols.forEach((c, ci) => {
    let y = MARGIN + (maxH - colHeights[ci]) / 2;
    for (const id of c) {
      pos.set(id, { x: MARGIN + ci * (W + COL_GAP), y, col: ci });
      y += nodeHeight(byId.get(id)!) + NODE_GAP;
    }
  });
  return { pos, width: MARGIN * 2 + cols.length * W + (cols.length - 1) * COL_GAP, height: maxH + MARGIN * 2 };
}

export default function SchemaView({ ctx, selected, onSelect }: { ctx: Ctx; selected: string | null; onSelect: (id: string | null) => void }) {
  const { snapshot, relationships, recs, go } = ctx;
  const [showInferred, setShowInferred] = useState(true);
  const [query, setQuery] = useState("");
  const rels = useMemo(() => relationships.filter((r) => showInferred || r.provenance === "verified"), [relationships, showInferred]);
  const connectedIds = useMemo(() => new Set(relationships.flatMap((r) => [r.fromTable, r.toTable])), [relationships]);
  const graphTables = useMemo(() => snapshot.tables.filter((t) => connectedIds.has(t.id)), [snapshot.tables, connectedIds]);
  const isolated = useMemo(() => snapshot.tables.filter((t) => !connectedIds.has(t.id)), [snapshot.tables, connectedIds]);
  const laid = useMemo(() => layout(graphTables, relationships), [graphTables, relationships]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [cw, setCw] = useState(0);
  const [zoom, setZoom] = useState<number | "fit">("fit");
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setCw(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fit = cw ? Math.min(1, Math.max(0.8, (cw - 8) / laid.width)) : 1;
  const scale = zoom === "fit" ? fit : zoom;
  const step = (d: number) => setZoom(Math.min(1.6, Math.max(0.5, Math.round((scale + d) * 10) / 10)));
  const byId = useMemo(() => new Map(snapshot.tables.map((t) => [t.id, t])), [snapshot.tables]);

  const q = query.trim().toLowerCase();
  const matches = (t: Table) => !q || t.name.includes(q) || t.columns.some((c) => c.name.includes(q));
  const related = new Set<string>();
  if (selected) {
    related.add(selected);
    rels.forEach((r) => (r.fromTable === selected || r.toTable === selected) && (related.add(r.fromTable), related.add(r.toTable)));
  }
  const dim = (id: string) => (selected ? !related.has(id) : q ? !matches(byId.get(id)!) : false);

  const fkCols = new Map<string, Relationship>();
  rels.forEach((r) => r.fromColumns.forEach((c) => fkCols.set(`${r.fromTable}.${c}`, r)));

  const table = selected ? byId.get(selected) : null;
  const tableRels = table ? relationships.filter((r) => r.fromTable === table.id || r.toTable === table.id) : [];
  const tableRecs = table ? recs.filter((r) => r.tables.includes(table.id)) : [];
  const inferred = relationships.filter((r) => r.provenance === "inferred");
  const suggested = table ? ANSWERS.find((a) => a.tables.includes(table.name)) : null;

  return (
    <div className="page page-wide">
      <header className="page-head">
        <div>
          <h1>Schema Graph</h1>
          <p className="page-sub">Tables, keys and relationships. Solid edges are enforced by constraints; dashed edges are inferred.</p>
        </div>
        <div className="head-actions">
          <label className="search">
            <Icon name="search" size={14} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find table or column" aria-label="Find table or column" />
          </label>
          <label className="toggle">
            <input type="checkbox" checked={showInferred} onChange={(e) => setShowInferred(e.target.checked)} />
            <span className="toggle-ui" aria-hidden="true" />
            Show inferred
          </label>
        </div>
      </header>

      <div className="schema-layout">
        <section className="card graph-card">
          <div className="zoom" role="group" aria-label="Zoom">
            <button type="button" onClick={() => step(-0.1)} aria-label="Zoom out">−</button>
            <button type="button" className={zoom === "fit" ? "on" : ""} onClick={() => setZoom("fit")}>Fit</button>
            <span className="zoom-val">{Math.round(scale * 100)}%</span>
            <button type="button" onClick={() => step(0.1)} aria-label="Zoom in">+</button>
          </div>
          <div className="graph-scroll" ref={scrollRef}>
            <svg
              viewBox={`0 0 ${laid.width} ${laid.height}`}
              width={laid.width * scale}
              height={laid.height * scale}
              className="graph"
              role="img"
              aria-label="Schema graph"
              onClick={(e) => e.target === e.currentTarget && onSelect(null)}
            >
              {rels.map((r) => {
                const a = laid.pos.get(r.fromTable);
                const b = laid.pos.get(r.toTable);
                const ta = byId.get(r.fromTable);
                const tb = byId.get(r.toTable);
                if (!a || !b || !ta || !tb) return null;
                const ra = Math.max(0, ta.columns.findIndex((c) => c.name === r.fromColumns[0]));
                const rb = Math.max(0, tb.columns.findIndex((c) => c.name === r.toColumns[0]));
                const y1 = a.y + HEAD + ra * ROW + ROW / 2;
                const y2 = b.y + HEAD + rb * ROW + ROW / 2;
                let d: string;
                let ex: number;
                if (a.col === b.col) {
                  const x = a.x + W;
                  ex = x;
                  d = `M${x},${y1} C${x + 56},${y1} ${x + 56},${y2} ${x},${y2}`;
                } else {
                  const forward = b.col > a.col;
                  const x1 = forward ? a.x + W : a.x;
                  const x2 = forward ? b.x : b.x + W;
                  ex = x2;
                  const k = (x2 - x1) * 0.5;
                  d = `M${x1},${y1} C${x1 + k},${y1} ${x2 - k},${y2} ${x2},${y2}`;
                }
                const hot = selected && (r.fromTable === selected || r.toTable === selected);
                const faded = (selected && !hot) || (!selected && q && (dim(r.fromTable) || dim(r.toTable)));
                return (
                  <g key={r.id} className={`edge-g ${hot ? "hot" : ""} ${faded ? "faded" : ""}`}>
                    <path d={d} className={`edge ${r.provenance}`}>
                      <title>{`${r.fromTable}.${r.fromColumns.join(",")} → ${r.toTable}.${r.toColumns.join(",")} · ${r.reason}`}</title>
                    </path>
                    <circle cx={ex} cy={y2} r="3" className={`edge-end ${r.provenance}`} />
                  </g>
                );
              })}
              {graphTables.map((t) => {
                const p = laid.pos.get(t.id)!;
                const on = selected === t.id;
                return (
                  <g
                    key={t.id}
                    transform={`translate(${p.x},${p.y})`}
                    className={`node ${on ? "on" : ""} ${dim(t.id) ? "faded" : ""}`}
                    onClick={() => onSelect(on ? null : t.id)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${t.name}, ${t.columns.length} columns`}
                    onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onSelect(on ? null : t.id))}
                  >
                    <rect width={W} height={nodeHeight(t)} rx="7" className="node-box" />
                    <rect width={W} height={HEAD} rx="7" className="node-head" />
                    <rect y={HEAD - 7} width={W} height={7} className="node-head" />
                    <text x="12" y="23" className="node-title">{t.name}</text>
                    <text x={W - 12} y="23" textAnchor="end" className="node-rows">
                      {formatCompactRows(t.estimatedRows)}
                    </text>
                    {t.columns.map((c, i) => {
                      const fk = fkCols.get(`${t.id}.${c.name}`);
                      return (
                        <g key={c.name} transform={`translate(0,${HEAD + i * ROW})`}>
                          <text x="12" y="15" className={`node-col ${c.isPrimaryKey ? "pk" : ""}`}>{c.name}</text>
                          <text x={W - 12} y="15" textAnchor="end" className={`node-key ${fk?.provenance === "inferred" ? "inf" : ""}`}>
                            {c.isPrimaryKey ? "PK" : fk ? (fk.provenance === "inferred" ? "FK?" : "FK") : shortType(c.dataType)}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                );
              })}
            </svg>
          </div>
          {isolated.length > 0 && (
            <div className="isolated">
              <span className="label">Isolated tables · {isolated.length}</span>
              {isolated.map((t) => (
                <button key={t.id} type="button" className={`chip chip-node ${selected === t.id ? "on" : ""}`} onClick={() => onSelect(selected === t.id ? null : t.id)}>
                  {t.name} <span className="muted">{formatCompactRows(t.estimatedRows)}</span>
                </button>
              ))}
              <span className="muted small">No declared or inferred relationships</span>
            </div>
          )}
          <footer className="graph-foot">
            <span><i className="lg lg-solid" /> Verified foreign key</span>
            <span><i className="lg lg-dash" /> Inferred relationship</span>
            <span className="mono">PK primary key · FK foreign key · FK? inferred</span>
          </footer>
        </section>

        <aside className="card inspector" aria-label="Inspector">
          {table ? (
            <>
              <header className="insp-head">
                <span className="label">Table</span>
                <h2>{table.id}</h2>
                <div className="insp-stats">
                  <span><b>{formatNumber(table.estimatedRows ?? 0)}</b> rows</span>
                  <span><b>{formatBytes(table.sizeBytes ?? 0)}</b></span>
                  <span><b>{table.columns.length}</b> columns</span>
                </div>
              </header>
              <section className="insp-sec">
                <span className="label">Columns</span>
                <table className="cols">
                  <tbody>
                    {table.columns.map((c) => {
                      const fk = relationships.find((r) => r.fromTable === table.id && r.fromColumns.includes(c.name));
                      return (
                        <tr key={c.name}>
                          <td className="mono">{c.name}</td>
                          <td className="muted mono">{shortType(c.dataType)}{c.nullable ? "" : " ·nn"}</td>
                          <td className="right">
                            {c.isPrimaryKey && <span className="key">PK</span>}
                            {fk && <span className={`key ${fk.provenance === "inferred" ? "key-inf" : ""}`}>{fk.provenance === "inferred" ? "FK?" : "FK"}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </section>
              <section className="insp-sec">
                <span className="label">Relationships · {tableRels.length}</span>
                {tableRels.length === 0 && <p className="muted small">No relationships. This table is isolated.</p>}
                <ul className="rel-list">
                  {tableRels.map((r) => (
                    <li key={r.id}>
                      <code>
                        {short(r.fromTable)}.{r.fromColumns.join(",")} → {short(r.toTable)}
                      </code>
                      <Provenance kind={r.provenance} confidence={r.confidence} />
                      <p className="muted small">{r.reason}</p>
                    </li>
                  ))}
                </ul>
              </section>
              {tableRecs.length > 0 && (
                <section className="insp-sec">
                  <span className="label">Findings · {tableRecs.length}</span>
                  <ul className="mini-recs">
                    {tableRecs.map((r) => (
                      <li key={r.id}>
                        <Severity level={r.severity} />
                        <span>{r.title}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              <footer className="insp-foot">
                {suggested && (
                  <button type="button" className="btn btn-primary btn-block" onClick={() => go("ask", { question: suggested.question })}>
                    Ask about {table.name}
                  </button>
                )}
                <button type="button" className="btn btn-ghost btn-block" onClick={() => go("advisor")}>Open Schema Advisor</button>
              </footer>
            </>
          ) : (
            <>
              <header className="insp-head">
                <span className="label">Inspector</span>
                <h2>Select a table</h2>
                <p className="muted small">Choose any table in the graph to see its columns, relationships and findings.</p>
              </header>
              <section className="insp-sec">
                <span className="label">Inferred relationships to review · {inferred.length}</span>
                <ul className="rel-list">
                  {inferred.map((r) => (
                    <li key={r.id}>
                      <button type="button" className="rel-btn" onClick={() => onSelect(r.fromTable)}>
                        <code>
                          {short(r.fromTable)}.{r.fromColumns[0]} → {short(r.toTable)}
                        </code>
                        <Provenance kind="inferred" confidence={r.confidence} />
                      </button>
                      <p className="muted small">{r.reason}. Declare a foreign key to make it verified.</p>
                    </li>
                  ))}
                </ul>
              </section>
              <section className="insp-sec">
                <span className="label">How edges are established</span>
                <dl className="kv kv-tight">
                  <div><dt>Verified</dt><dd>pg_constraint, confidence 1.0</dd></div>
                  <div><dt>Inferred</dt><dd>Name and key type, 0.5 to 0.8</dd></div>
                </dl>
                <p className="muted small">Inferred edges are labelled wherever they appear, including in answers. <Evidence kind="speculative" /></p>
              </section>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

const short = (id: string) => id.split(".")[1] ?? id;
function shortType(t: string) {
  return t.replace("timestamp with time zone", "timestamptz").replace("character varying", "varchar").replace("integer", "int4").replace("bigint", "int8").replace("boolean", "bool");
}
function formatCompactRows(n: number | null) {
  if (n == null) return "";
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

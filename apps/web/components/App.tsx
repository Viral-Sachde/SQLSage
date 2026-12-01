"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { adviseSchema } from "@sqlsage/core";
import { buildGraph } from "@sqlsage/graph";
import type { Relationship, SchemaSnapshot } from "@sqlsage/shared";
import { demoSnapshot } from "@/lib/demo";
import { Wordmark } from "./Logo";
import { Icon } from "./ui";
import Overview from "./views/Overview";
import SchemaView from "./views/SchemaView";
import AskView from "./views/AskView";
import AdvisorView from "./views/AdvisorView";
import InsightsView from "./views/InsightsView";

export const API = process.env.NEXT_PUBLIC_SQLSAGE_API;

export type View = "overview" | "schema" | "ask" | "advisor" | "insights";
const NAV: { id: View; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "overview" },
  { id: "schema", label: "Schema Graph", icon: "schema" },
  { id: "ask", label: "Ask Your Data", icon: "ask" },
  { id: "advisor", label: "Schema Advisor", icon: "advisor" },
  { id: "insights", label: "Business Insights", icon: "insights" },
];

export interface Ctx {
  snapshot: SchemaSnapshot;
  relationships: Relationship[];
  graph: ReturnType<typeof buildGraph>;
  recs: ReturnType<typeof adviseSchema>;
  live: boolean;
  go: (view: View, opts?: { table?: string; question?: string }) => void;
}

function since(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  return `${Math.round(s / 3600)} h ago`;
}

export default function App() {
  const [view, setView] = useState<View>("overview");
  const [snapshot, setSnapshot] = useState<SchemaSnapshot>(demoSnapshot);
  const [live, setLive] = useState(false);
  const [table, setTable] = useState<string | null>(null);
  const [question, setQuestion] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [, tick] = useState(0);

  useEffect(() => {
    const fromHash = window.location.hash.slice(1) as View;
    if (NAV.some((n) => n.id === fromHash)) setView(fromHash);
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) (setView("ask"), setQuestion(q));
    const t = setInterval(() => tick((n) => n + 1), 30000);
    return () => clearInterval(t);
  }, []);

  const load = useCallback(async (refresh = false) => {
    if (!API) return;
    setRefreshing(true);
    try {
      const r = await fetch(`${API}/api/schema${refresh ? "?refresh=1" : ""}`);
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { snapshot: SchemaSnapshot };
      setSnapshot(d.snapshot);
      setLive(true);
    } catch {
      setLive(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const graph = useMemo(() => buildGraph(snapshot), [snapshot]);
  const recs = useMemo(() => adviseSchema(snapshot), [snapshot]);

  const go: Ctx["go"] = (v, opts) => {
    setView(v);
    if (opts?.table !== undefined) setTable(opts.table);
    if (opts?.question !== undefined) setQuestion(opts.question);
    history.replaceState(null, "", `#${v}`);
    document.querySelector(".main")?.scrollTo({ top: 0 });
  };

  const ctx: Ctx = { snapshot, relationships: graph.relationships, graph, recs, live, go };
  const current = NAV.find((n) => n.id === view)!;

  return (
    <div className="shell">
      <aside className="side">
        <div className="side-brand">
          <Wordmark />
        </div>
        <div className="conn">
          <span className="conn-icon"><Icon name="db" size={16} /></span>
          <div className="conn-text">
            <span className="conn-name">{snapshot.database}</span>
            <span className="conn-meta">
              <i className={`led ${live ? "led-live" : "led-demo"}`} />
              {live ? "Connected · PostgreSQL" : "Demo data · PostgreSQL"}
            </span>
          </div>
        </div>
        <nav className="side-nav" aria-label="Sections">
          {NAV.map((n) => (
            <button key={n.id} type="button" className={view === n.id ? "on" : ""} aria-current={view === n.id ? "page" : undefined} onClick={() => go(n.id)}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.id === "advisor" && recs.length > 0 && <span className="nav-count">{recs.length}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <span className="label">Guardrails</span>
          <dl className="guard">
            <div><dt>Access</dt><dd>Read-only</dd></div>
            <div><dt>Timeout</dt><dd>5 s</dd></div>
            <div><dt>Row limit</dt><dd>500</dd></div>
            <div><dt>Egress</dt><dd>schema</dd></div>
          </dl>
          <span className="version">SQLsage v0.1.0</span>
        </div>
      </aside>

      <div className="frame">
        <header className="top">
          <div className="crumbs">
            <span className="crumb-db">{snapshot.database}</span>
            <span className="crumb-sep">/</span>
            <span>public</span>
            <span className="crumb-sep">/</span>
            <span className="crumb-now">{current.label}</span>
          </div>
          <div className="top-meta">
            {!live && <span className="pill pill-demo">Demo data</span>}
            <span className="pill"><Icon name="lock" size={12} /> Read-only</span>
            <span className="top-time">Snapshot {since(snapshot.capturedAt)}</span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => (live ? load(true) : setSnapshot({ ...snapshot, capturedAt: new Date().toISOString() }))} disabled={refreshing}>
              <Icon name="refresh" size={14} />
              {refreshing ? "Refreshing" : "Refresh"}
            </button>
          </div>
        </header>
        <main className="main">
          {view === "overview" && <Overview ctx={ctx} />}
          {view === "schema" && <SchemaView ctx={ctx} selected={table} onSelect={setTable} />}
          {view === "ask" && <AskView ctx={ctx} initial={question} onConsumed={() => setQuestion(null)} />}
          {view === "advisor" && <AdvisorView ctx={ctx} />}
          {view === "insights" && <InsightsView ctx={ctx} />}
        </main>
      </div>
    </div>
  );
}

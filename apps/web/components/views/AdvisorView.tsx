"use client";

import { useState } from "react";
import type { Recommendation } from "@sqlsage/shared";
import { API, type Ctx } from "../App";
import { USE_CASES, USE_CASE_RECS, type UseCase } from "@/lib/usecases";
import { Sql } from "../Sql";
import { CopyButton, Evidence, Segmented, Severity } from "../ui";

type Sev = "all" | Recommendation["severity"];
type Ev = "all" | Recommendation["evidence"];

export default function AdvisorView({ ctx }: { ctx: Ctx }) {
  const [sev, setSev] = useState<Sev>("all");
  const [ev, setEv] = useState<Ev>("all");
  const [useCase, setUseCase] = useState<UseCase>(USE_CASES[0]);
  const [review, setReview] = useState<{ useCase: string; recs: Recommendation[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const all = [...(review?.recs ?? []), ...ctx.recs];
  const shown = all.filter((r) => (sev === "all" || r.severity === sev) && (ev === "all" || r.evidence === ev));
  const count = (s: Recommendation["severity"]) => all.filter((r) => r.severity === s).length;

  async function runReview() {
    setErr(null);
    if (ctx.live && API) {
      setBusy(true);
      try {
        const r = await fetch(`${API}/api/advise`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ useCase }) });
        const d = (await r.json()) as Recommendation[];
        if (!r.ok) throw new Error("Review failed");
        setReview({ useCase, recs: d.filter((x) => x.id.startsWith("usecase:")) });
      } catch (e) {
        setErr(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(false);
      }
      return;
    }
    setReview({ useCase, recs: USE_CASE_RECS[useCase] });
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Schema Advisor</h1>
          <p className="page-sub">Findings with evidence. SQLsage proposes changes as DDL; it never applies them.</p>
        </div>
      </header>

      <section className="card review">
        <div className="review-text">
          <h2>Use-case review</h2>
          <p className="card-sub">Describe what you are building and SQLsage looks for concepts the schema may be missing. Every result is speculative and none is assumed necessary.</p>
        </div>
        <div className="review-controls">
          <Segmented label="Use case" value={useCase} onChange={setUseCase} options={USE_CASES.map((u) => ({ value: u, label: u }))} />
          <button type="button" className="btn btn-primary" onClick={runReview} disabled={busy}>
            {busy ? "Reviewing" : review?.useCase === useCase ? "Run again" : "Run review"}
          </button>
        </div>
        {err && <p className="reject">{err}</p>}
      </section>

      <div className="toolbar">
        <Segmented
          label="Severity"
          value={sev}
          onChange={setSev}
          options={[
            { value: "all", label: "All", count: all.length },
            { value: "high", label: "High", count: count("high") },
            { value: "medium", label: "Medium", count: count("medium") },
            { value: "low", label: "Low", count: count("low") },
            { value: "info", label: "Info", count: count("info") },
          ]}
        />
        <Segmented
          label="Evidence"
          value={ev}
          onChange={setEv}
          options={[
            { value: "all", label: "Any evidence" },
            { value: "measured", label: "Measured" },
            { value: "speculative", label: "Speculative" },
          ]}
        />
      </div>

      <div className="recs">
        {shown.length === 0 && <p className="muted">No findings match these filters.</p>}
        {shown.map((r) => (
          <article key={r.id} className={`card rec ${r.id.startsWith("uc:") || r.id.startsWith("usecase:") ? "rec-uc" : ""}`}>
            <header className="rec-head">
              <Severity level={r.severity} />
              <h3>{r.title}</h3>
              <span className="rec-kind">{r.kind}</span>
              <Evidence kind={r.evidence} />
            </header>
            <p className="rec-why">{r.rationale}</p>
            <div className="rec-meta">
              {r.tables.map((t) => <code key={t} className="chip">{t}</code>)}
              {(r.id.startsWith("uc:") || r.id.startsWith("usecase:")) && review && <span className="muted small">From review · {review.useCase}</span>}
            </div>
            {r.sql && (
              <div className="rec-ddl">
                <header className="a-head">
                  <span className="label">Proposed change</span>
                  <CopyButton text={r.sql} label="Copy DDL" />
                </header>
                <Sql code={r.sql} />
                <p className="muted small">Review this statement and run it yourself during a maintenance window. SQLsage will not execute it.</p>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

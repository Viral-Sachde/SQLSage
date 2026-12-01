"use client";

import { useEffect, useRef, useState } from "react";
import { validateReadOnlySql } from "@sqlsage/core";
import { API, type Ctx } from "../App";
import { ANSWERS, matchAnswer, type Answer } from "@/lib/answers";
import { Sql } from "../Sql";
import { CopyButton, Icon, Provenance } from "../ui";

type Turn =
  | { id: number; kind: "answer"; question: string; answer: Answer; stage: number }
  | { id: number; kind: "sql"; question: string; ok: boolean; reason?: string }
  | { id: number; kind: "live"; question: string; sql?: string; columns?: string[]; rows?: Record<string, unknown>[]; explanation?: string; error?: string; ms?: number; pending: boolean }
  | { id: number; kind: "miss"; question: string };

const CHECKS = ["Single statement", "SELECT or WITH only", "No writes or DDL", "No row locks", "No unsafe functions"];
const STAGES = ["Scoping tables", "Writing SQL", "Validating", "Running read-only", "Explaining"];
const looksLikeSql = (s: string) => /^\s*(select|with|insert|update|delete|drop|alter|create|truncate|grant)\b/i.test(s);

export default function AskView({ ctx, initial, onConsumed }: { ctx: Ctx; initial: string | null; onConsumed: () => void }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const idRef = useRef(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initial) {
      ask(initial);
      onConsumed();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns.length]);

  function update(id: number, patch: Partial<Turn>) {
    setTurns((ts) => ts.map((t) => (t.id === id ? ({ ...t, ...patch } as Turn) : t)));
  }

  async function ask(raw: string) {
    const question = raw.trim();
    if (!question) return;
    const id = ++idRef.current;
    setInput("");

    if (looksLikeSql(question)) {
      const v = validateReadOnlySql(question);
      setTurns((ts) => [...ts, { id, kind: "sql", question, ok: v.ok, reason: v.reason }]);
      return;
    }

    if (ctx.live && API) {
      setTurns((ts) => [...ts, { id, kind: "live", question, pending: true }]);
      try {
        const r = await fetch(`${API}/api/ask`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question, explain: true }) });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message ?? `Request failed (${r.status})`);
        update(id, { pending: false, sql: d.sql, columns: d.result.columns, rows: d.result.rows, explanation: d.explanation, ms: d.result.durationMs });
      } catch (e) {
        update(id, { pending: false, error: e instanceof Error ? e.message : String(e) });
      }
      return;
    }

    const answer = matchAnswer(question);
    if (!answer) {
      setTurns((ts) => [...ts, { id, kind: "miss", question }]);
      return;
    }
    setTurns((ts) => [...ts, { id, kind: "answer", question, answer, stage: 0 }]);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return update(id, { stage: STAGES.length });
    for (let s = 1; s <= STAGES.length; s++) setTimeout(() => update(id, { stage: s }), s * 170);
  }

  return (
    <div className="page ask-page">
      <header className="page-head">
        <div>
          <h1>Ask Your Data</h1>
          <p className="page-sub">Plain questions in. Validated, read-only SQL and an explained result out.</p>
        </div>
        {turns.length > 0 && (
          <button type="button" className="btn btn-ghost" onClick={() => setTurns([])}>New conversation</button>
        )}
      </header>

      {turns.length === 0 && (
        <section className="ask-empty">
          <span className="label">Suggested questions</span>
          <div className="suggest-grid">
            {ANSWERS.map((a) => (
              <button key={a.question} type="button" className="suggest" onClick={() => ask(a.question)}>
                <span className="suggest-q">{a.question}</span>
                <span className="suggest-meta">
                  {a.tables.join(" · ")}
                  {a.joins.some((j) => j.provenance === "inferred") && <span className="inf-note">uses inferred join</span>}
                </span>
              </button>
            ))}
          </div>
          <p className="muted small">
            You can also paste SQL to see how the validator treats it. Try <code>delete from customers</code>.
          </p>
        </section>
      )}

      <div className="thread">
        {turns.map((t) => (
          <article key={t.id} className="turn">
            <div className="turn-q">
              <span className="label">You asked</span>
              <p>{t.question}</p>
            </div>
            {t.kind === "answer" && <AnswerCard a={t.answer} stage={t.stage} />}
            {t.kind === "sql" && <SqlVerdict sql={t.question} ok={t.ok} reason={t.reason} />}
            {t.kind === "miss" && <Miss onPick={ask} />}
            {t.kind === "live" && <LiveCard t={t} />}
          </article>
        ))}
        <div ref={endRef} />
      </div>

      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              ask(input);
            }
          }}
          rows={1}
          placeholder="Ask a question about your data"
          aria-label="Question"
        />
        <button type="submit" className="btn btn-primary" disabled={!input.trim()}>
          Ask <Icon name="arrow" size={14} />
        </button>
        <p className="composer-foot">
          Read-only transaction · 5 s timeout · 500 row limit · Egress: schema{ctx.live ? "" : " · Demo answers"}
        </p>
      </form>
    </div>
  );
}

function AnswerCard({ a, stage }: { a: Answer; stage: number }) {
  const done = stage >= STAGES.length;
  const v = validateReadOnlySql(a.sql);
  return (
    <div className="answer">
      {!done && (
        <ol className="stages" aria-live="polite">
          {STAGES.map((s, i) => (
            <li key={s} className={i < stage ? "done" : i === stage ? "now" : ""}>{s}</li>
          ))}
        </ol>
      )}
      {stage >= 1 && (
        <section className="a-sec">
          <header className="a-head"><span className="label">Interpretation</span></header>
          <div className="interp">
            <div>
              <span className="k">Tables</span>
              <div className="chips">{a.tables.map((t) => <code key={t} className="chip">{t}</code>)}</div>
            </div>
            <div>
              <span className="k">Joins</span>
              {a.joins.length === 0 ? (
                <span className="muted small">None, single table</span>
              ) : (
                <ul className="joins">
                  {a.joins.map((j) => (
                    <li key={j.on}>
                      <code>{j.on}</code>
                      <Provenance kind={j.provenance} confidence={j.confidence} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <span className="k">Assumptions</span>
              <ul className="assume">{a.assumptions.map((s) => <li key={s}>{s}</li>)}</ul>
            </div>
          </div>
        </section>
      )}
      {stage >= 2 && (
        <section className="a-sec">
          <header className="a-head">
            <span className="label">SQL</span>
            <CopyButton text={a.sql} />
          </header>
          <Sql code={a.sql} />
        </section>
      )}
      {stage >= 3 && (
        <section className="a-sec">
          <header className="a-head">
            <span className="label">Validation</span>
            <span className={v.ok ? "ok" : "bad"}>{v.ok ? "Passed · safe to run" : `Rejected · ${v.reason}`}</span>
          </header>
          <ul className="checks">{CHECKS.map((c) => <li key={c}><Icon name="check" size={13} /> {c}</li>)}</ul>
        </section>
      )}
      {stage >= 4 && (
        <section className="a-sec">
          <header className="a-head">
            <span className="label">Result</span>
            <span className="muted mono small">{a.rows.length} rows · {a.durationMs} ms</span>
          </header>
          <div className="table-scroll">
            <table className="data">
              <thead>
                <tr>{a.columns.map((c, i) => <th key={c} className={a.numeric.includes(i) ? "num" : ""}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {a.rows.map((r, ri) => (
                  <tr key={ri}>{r.map((v, i) => <td key={i} className={a.numeric.includes(i) ? "num" : ""}>{v}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {done && (
        <section className="a-sec a-explain">
          <header className="a-head"><span className="label">Answer</span></header>
          <p className="a-summary">{a.summary}</p>
          <ul className="a-points">{a.points.map((p) => <li key={p}>{p}</li>)}</ul>
          {a.caveats.length > 0 && (
            <div className="caveats">
              <span className="k">Caveats</span>
              <ul>{a.caveats.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function SqlVerdict({ sql, ok, reason }: { sql: string; ok: boolean; reason?: string }) {
  return (
    <div className="answer">
      <section className="a-sec">
        <header className="a-head">
          <span className="label">Direct SQL</span>
          <span className={ok ? "ok" : "bad"}>{ok ? "Passed validation" : "Rejected by validator"}</span>
        </header>
        <Sql code={sql} />
        <p className={ok ? "muted small" : "reject"}>
          {ok ? "This statement is read-only and would run with a timeout and row limit once a server is connected." : `${reason}. SQLsage only executes single, read-only SELECT or WITH statements.`}
        </p>
      </section>
    </div>
  );
}

function Miss({ onPick }: { onPick: (q: string) => void }) {
  return (
    <div className="answer">
      <section className="a-sec">
        <p>The demo answers a fixed set of questions against sample data. Connect the SQLsage server to ask anything about your own database.</p>
        <div className="chips chips-gap">
          {ANSWERS.map((a) => (
            <button key={a.question} type="button" className="chip chip-btn" onClick={() => onPick(a.question)}>{a.question}</button>
          ))}
        </div>
      </section>
    </div>
  );
}

function LiveCard({ t }: { t: Extract<Turn, { kind: "live" }> }) {
  if (t.pending) return <div className="answer"><p className="muted a-sec">Working…</p></div>;
  if (t.error) return <div className="answer"><p className="reject a-sec">{t.error}</p></div>;
  return (
    <div className="answer">
      {t.sql && (
        <section className="a-sec">
          <header className="a-head"><span className="label">SQL</span><CopyButton text={t.sql} /></header>
          <Sql code={t.sql} />
        </section>
      )}
      <section className="a-sec">
        <header className="a-head"><span className="label">Result</span><span className="muted mono small">{t.rows?.length ?? 0} rows · {t.ms} ms</span></header>
        <div className="table-scroll">
          <table className="data">
            <thead><tr>{t.columns?.map((c) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>{t.rows?.map((r, i) => <tr key={i}>{t.columns?.map((c) => <td key={c}>{String(r[c])}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>
      {t.explanation && <section className="a-sec a-explain"><p className="a-summary">{t.explanation}</p></section>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { checker } from "./patterns";

const KINDS: { k: string; label: string; c: string; b: string; hint: string; tpl: string }[] = [
  { k: "bug", label: "Bug", c: "#e5002d", b: "#FF63A5", hint: "Something broke", tpl: "What happened:\n\nWhat I expected:\n\nDatabase / engine:\n" },
  { k: "idea", label: "Idea", c: "#FFD21F", b: "#FF8F14", hint: "A check, a feature, an engine", tpl: "The problem:\n\nWhat would help:\n" },
  { k: "host", label: "Self-hosting", c: "#038CFF", b: "#00C2FF", hint: "Setup and deployment", tpl: "My setup:\n\nWhere I'm stuck:\n" },
  { k: "hi", label: "Say hi", c: "#22D17B", b: "#FFD21F", hint: "Just because", tpl: "" },
];

export default function TicketComposer({ issues }: { issues: string }) {
  const [ki, setKi] = useState(0);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState(KINDS[0].tpl);
  const kind = KINDS[ki];

  const pick = (i: number) => {
    if (body.trim() === "" || KINDS.some((k) => k.tpl === body)) setBody(KINDS[i].tpl);
    setKi(i);
  };
  const fullTitle = `[${kind.label}] ${title || "Untitled"}`;
  const href = `${issues}?${new URLSearchParams({ title: fullTitle, body: body || "(no details)" }).toString()}`;
  const ticketNo = (title.length * 37 + body.length * 11 + ki * 101) % 9000 + 1000;

  return (
    <div className="ticket-wrap">
      <form className="composer-form" onSubmit={(e) => { e.preventDefault(); window.open(href, "_blank", "noopener"); }}>
        <fieldset className="kinds">
          <legend className="mono">01 · WHAT’S THIS ABOUT</legend>
          {KINDS.map((k, i) => (
            <button type="button" key={k.k} className={`kind ${i === ki ? "on" : ""}`} onClick={() => pick(i)} aria-pressed={i === ki} style={{ ["--c" as string]: k.c, ["--t" as string]: k.c === "#e5002d" || k.c === "#038CFF" ? "#fff" : "#131313" }}>
              <span className="sq" style={{ background: k.c }} />
              <b>{k.label}</b>
              <span>{k.hint}</span>
            </button>
          ))}
        </fieldset>
        <label className="field">
          <span className="mono">02 · ONE-LINE SUMMARY</span>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Index advisor misses partial indexes" maxLength={90} />
        </label>
        <label className="field">
          <span className="mono">03 · DETAILS</span>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={7} />
        </label>
        <div className="submit-row">
          <button className="btn btn-ink" type="submit">Open it on GitHub ↗</button>
          <span className="mono dim small">NO FORMS, NO INBOX. IT BECOMES A PUBLIC GITHUB ISSUE YOU CAN REVIEW FIRST.</span>
        </div>
      </form>

      <aside className="ticket" aria-label="Preview">
        <div className="ticket-top" style={{ backgroundImage: checker(kind.c, kind.b, "#131313", 22) }} />
        <div className="ticket-body">
          <div className="ticket-meta mono">
            <span>#{ticketNo}</span>
            <span className="tk" style={{ background: kind.c, color: kind.c === "#e5002d" || kind.c === "#038CFF" ? "#fff" : "#131313" }}>{kind.label.toUpperCase()}</span>
          </div>
          <h3>{title || <span className="ph">Your summary shows up here</span>}</h3>
          <pre className="mono">{body || "…"}</pre>
          <div className="ticket-perf" aria-hidden />
          <div className="ticket-foot mono">
            <span>TO: SQLSAGE / ISSUES</span>
            <span>STATUS: DRAFT</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

import type { Metadata } from "next";
import CheckMatrix from "@/components/CheckMatrix";
import Interfaces from "@/components/Interfaces";
import PageHero from "@/components/PageHero";
import Pipeline from "@/components/Pipeline";
import { checker } from "@/components/patterns";
import { C, DEMO } from "@/lib/site";

export const metadata: Metadata = { title: "Features" };

const BENTO: { t: string; d: string; c: string; v: "graph" | "index" | "rewrite" | "load" | "ask" | "diff"; span?: boolean }[] = [
  { t: "Schema graph", d: "Every table, key and join path. Verified edges solid, inferred ones dashed with a confidence score.", c: C.blue, v: "graph", span: true },
  { t: "Index advisor", d: "Which index, on which columns, in which order. And which ones to drop.", c: C.pink, v: "index" },
  { t: "Query rewrite", d: "Your slowest statements, rewritten the standard way in your dialect.", c: C.orange, v: "rewrite" },
  { t: "Load model", d: "Your top queries at 5×, 10× and 50× traffic, before your users find out.", c: C.yellow, v: "load" },
  { t: "Ask in English", d: "Plain questions in, validated read-only SQL out, with the reasoning shown.", c: C.green, v: "ask" },
  { t: "Audit diffs", d: "Run it weekly. See what got better, what got worse, and which deploy did it.", c: C.cyan, v: "diff", span: true },
];

function Mini({ v, c }: { v: string; c: string }) {
  if (v === "graph") return (
    <svg viewBox="0 0 240 110" className="mini" aria-hidden>
      <path d="M40 30 H120 V80 H200" fill="none" stroke="#131313" strokeWidth="2.5" />
      <path d="M120 30 H200" fill="none" stroke="#131313" strokeWidth="2.5" strokeDasharray="6 5" />
      {[[40, 30], [120, 30], [200, 30], [120, 80], [200, 80]].map(([x, y], i) => (
        <rect key={i} x={x - 14} y={y - 14} width="28" height="28" fill={i === 2 ? "#fff" : c} stroke="#131313" strokeWidth="2.5" />
      ))}
    </svg>
  );
  if (v === "index") return (
    <div className="mini bars" aria-hidden>{[92, 70, 18, 55, 8].map((h, i) => <i key={i} style={{ height: `${h}%`, background: i === 2 || i === 4 ? c : "#131313" }} />)}</div>
  );
  if (v === "rewrite") return (
    <div className="mini rw mono" aria-hidden><s>OFFSET 200000</s><b style={{ background: c }}>WHERE id &lt; $1</b></div>
  );
  if (v === "load") return (
    <div className="mini lvl mono" aria-hidden>{["1×", "5×", "10×", "50×"].map((l, i) => <span key={l} style={{ background: i < 2 ? "#22D17B" : i === 2 ? c : "#e5002d", color: i === 3 ? "#fff" : "#131313" }}>{l}</span>)}</div>
  );
  if (v === "ask") return (
    <div className="mini askm" aria-hidden><span>who churned this quarter?</span><b className="mono" style={{ background: c }}>SELECT plan, COUNT(*) …</b></div>
  );
  return (
    <div className="mini diffm mono" aria-hidden>
      {[["+", "orders_customer_idx", "#22D17B"], ["−", "seq scan on orders", "#e5002d"], ["+", "fk subscriptions → customers", "#22D17B"], ["!", "events_log +12% this week", c]].map(([s, t, col], i) => (
        <span key={i}><i style={{ background: col }}>{s}</i>{t}</span>
      ))}
    </div>
  );
}

export default function FeaturesPage() {
  return (
    <main>
      <PageHero
        n="01"
        kicker="FEATURES"
        title={<>Thirty checks. One agent. Zero writes.</>}
        lede="SQLsage reads your schema and your query stats, runs every check below, and hands you a ranked list of what to fix, each with the SQL to fix it."
        a={C.pink}
        b={C.orange}
        solid={C.yellow}
      />

      <section className="psec">
        <div className="phead">
          <h2>The check matrix</h2>
          <p>Every check the agent runs, grouped by what it protects. Hover or tap a square.</p>
        </div>
        <CheckMatrix />
      </section>

      <section className="psec inkbg">
        <div className="phead inv">
          <h2>How an audit runs</h2>
          <p>Four steps, a few minutes, and not a single row of your data read.</p>
        </div>
        <Pipeline />
      </section>

      <section className="psec">
        <div className="phead">
          <h2>What you get</h2>
          <p>Six things the agent does with what it learns.</p>
        </div>
        <div className="bento">
          {BENTO.map((b) => (
            <article key={b.t} className={`bcard ${b.span ? "span" : ""}`}>
              <div className="bvis" style={{ backgroundImage: checker(b.c, "#ffffff", "#131313", 16) }}>
                <div className="bvis-in"><Mini v={b.v} c={b.c} /></div>
              </div>
              <h3>{b.t}</h3>
              <p>{b.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="psec pinkbg">
        <div className="stage tight" style={{ backgroundImage: checker(C.blue, C.cyan) }}>
          <Interfaces />
        </div>
      </section>

      <section className="psec">
        <div className="endcta" style={{ backgroundImage: checker(C.green, C.yellow) }}>
          <div className="final-box">
            <h2>See it on your own schema.</h2>
            <div className="cta">
              <a className="btn btn-ink" href={DEMO}>Open the app</a>
              <a className="btn btn-line" href="/#audit">Try the sample audit</a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

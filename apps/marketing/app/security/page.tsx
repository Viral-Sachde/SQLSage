import type { Metadata } from "next";
import EgressSim from "@/components/EgressSim";
import GuardTester from "@/components/GuardTester";
import PageHero from "@/components/PageHero";
import { checker } from "@/components/patterns";
import { C } from "@/lib/site";

export const metadata: Metadata = { title: "Security" };

const WALLS: { n: string; t: string; d: string; c: string }[] = [
  { n: "01", t: "Read-only role", d: "The credential itself can’t write. Everything else is a backup plan.", c: C.blue },
  { n: "02", t: "Read-only transaction", d: "Each statement runs inside a transaction the database refuses to commit writes in.", c: C.cyan },
  { n: "03", t: "Statement guard", d: "One SELECT or WITH. No DDL, no locks, no unsafe functions. Checked before it’s sent.", c: C.green },
  { n: "04", t: "Timeout", d: "Every statement is cancelled after five seconds by default.", c: C.yellow },
  { n: "05", t: "Row limit", d: "Results are capped, so a bad join can’t flood your network or your model.", c: C.orange },
  { n: "06", t: "Egress policy", d: "You decide what leaves, down to nothing at all.", c: C.pink },
];

export default function SecurityPage() {
  return (
    <main>
      <PageHero
        n="03"
        kicker="SECURITY"
        title={<>Built to read. Never to write.</>}
        lede="SQLsage connects with the least privilege there is, checks every statement before it runs, and lets you decide exactly what leaves your network."
        a={C.green}
        b={C.yellow}
        solid={C.blue}
      />

      <section className="psec">
        <div className="phead">
          <p className="mono kick">DEFENSE IN DEPTH</p>
          <h2>Six walls between the agent and your data.</h2>
          <p>Any one of them would stop a write. We built all six.</p>
        </div>
        <div className="walls">
          {WALLS.map((w, i) => (
            <div key={w.n} className="wall" style={{ ["--c" as string]: w.c, ["--i" as string]: i }}>
              <span className="mono wn">{w.n}</span>
              <b>{w.t}</b>
              <p>{w.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="psec greenbg">
        <div className="phead">
          <p className="mono kick">EGRESS</p>
          <h2>Decide what leaves.</h2>
          <p>Pick a policy and watch the data move. Switch to a local model and nothing leaves at all.</p>
        </div>
        <div className="stage tight" style={{ backgroundImage: checker(C.yellow, C.orange) }}>
          <EgressSim />
        </div>
      </section>

      <section className="psec inkbg">
        <div className="phead inv">
          <p className="mono kick">GUARDRAILS</p>
          <h2>Go on, try to break it.</h2>
          <p>Pick an attack or write your own. Every statement the agent generates goes through this check first.</p>
        </div>
        <div className="stage tight" style={{ backgroundImage: checker(C.pink, C.orange) }}>
          <GuardTester />
        </div>
      </section>
    </main>
  );
}

import AskDemo from "@/components/AskDemo";
import AuditDemo from "@/components/AuditDemo";
import Footer from "@/components/Footer";
import HeroAgent from "@/components/HeroAgent";
import { Wordmark } from "@/components/Logo";
import QueryDemo from "@/components/QueryDemo";
import ScaleDemo from "@/components/ScaleDemo";
import { checker, diamonds } from "@/components/patterns";

const GITHUB = "https://github.com/Viral-Sachde/SQLSage";
const DEMO = process.env.NEXT_PUBLIC_DEMO_URL ?? "http://localhost:3000";

const PINK = "#FF63A5", BLUE = "#038CFF", CYAN = "#00C2FF", ORANGE = "#FF8F14", TEAL = "#0DB5B0", CORAL = "#FF8A65", GREEN = "#22D17B", YELLOW = "#FFD21F";

const ENGINES: [string, string][] = [["PostgreSQL", BLUE], ["MySQL", ORANGE], ["SQL Server", PINK], ["SQLite", GREEN]];

const TRUST = [
  { t: "Read-only, always", d: "Read-only credentials and read-only transactions. Every query runs with a timeout and a row limit.", bg: checker(GREEN, YELLOW) },
  { t: "Runs where your data lives", d: "Self-host it next to your database. Use a hosted model or a local one; your rows never leave.", bg: diamonds(CORAL, TEAL) },
  { t: "Never auto-applied", d: "Every index, rewrite and schema change arrives as SQL you can read. SQLsage never runs it for you.", bg: checker(PINK, ORANGE) },
  { t: "You set the egress", d: "Choose what may leave: nothing, schema only, or schema and results.", bg: checker(CYAN, BLUE) },
];

const TICK = "AI AGENT FOR DATABASE AUDITS · ANY DATABASE · ANY DATA SERVICE · FINDS SLOW QUERIES · REWRITES THEM · TELLS YOU WHAT BREAKS AT SCALE · WRITES NOTHING · ";

export default function Page() {
  return (
    <>
      <div className="ticker mono" aria-hidden>
        <span>{TICK}</span>
        <span>{TICK}</span>
      </div>
      <header className="nav">
        <a href="#top" aria-label="SQLsage home"><Wordmark /></a>
        <nav aria-label="Primary">
          <a href="#audit"><i className="mono">01</i>Audit</a>
          <a href="#optimize"><i className="mono">02</i>Optimize</a>
          <a href="#scale"><i className="mono">03</i>Scale</a>
          <a href="#ask"><i className="mono">04</i>Ask</a>
        </nav>
        <a className="btn btn-pink sm" href={DEMO}>Open the app</a>
      </header>

      <main id="top">
        {/* 1 · HERO */}
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow mono"><span className="sq" style={{ background: GREEN }} />AI DATABASE AUDITOR</p>
            <h1>An AI agent that audits your database.</h1>
            <p className="lede">
              Connect any database or data service. SQLsage finds the queries and schema gaps that cost you most, rewrites them the standard way, and tells you what breaks at ten times the traffic. It reads everything. It writes nothing.
            </p>
            <div className="cta">
              <a className="btn btn-ink" href="#audit">Run a sample audit</a>
              <a className="btn btn-line" href={GITHUB}>View on GitHub</a>
            </div>
            <ul className="engines mono" aria-label="Supported databases">
              {ENGINES.map(([n, c]) => (
                <li key={n}><span className="sq" style={{ background: c }} />{n}</li>
              ))}
              <li className="any"><span className="sq plus">+</span>Any database or service</li>
            </ul>
          </div>
          <HeroAgent />
        </section>

        <div className="band" aria-hidden style={{ backgroundImage: checker(PINK, ORANGE, "#131313", 31) }} />

        {/* 2 · AUDIT */}
        <section id="audit" className="sec greenbg">
          <div className="card">
            <div className="stage" style={{ backgroundImage: checker(YELLOW, ORANGE) }}>
              <AuditDemo />
            </div>
            <div className="caption">
              <h2>Audit</h2>
              <p>The agent reads your catalogs and query stats, ranks what costs you most, and says how it knows. Every finding ships with the SQL to fix it.</p>
            </div>
          </div>
        </section>

        {/* 3 · OPTIMIZE */}
        <section id="optimize" className="sec pinkbg">
          <div className="card">
            <div className="stage concentric">
              <QueryDemo />
            </div>
            <div className="caption">
              <h2>Optimize</h2>
              <p>Pick a query your team actually writes. See the standard rewrite, why it’s faster, and the same fix in your dialect.</p>
            </div>
          </div>
        </section>

        {/* 4 · SCALE */}
        <section id="scale" className="sec yellowbg">
          <div className="card">
            <div className="stage" style={{ backgroundImage: checker(BLUE, CYAN) }}>
              <ScaleDemo />
            </div>
            <div className="caption">
              <h2>Scale</h2>
              <p>Turn the traffic up. See which query breaks first, why it breaks, and what to change before it does.</p>
            </div>
          </div>
        </section>

        {/* 5 · ASK */}
        <section id="ask" className="sec inkbg">
          <div className="card">
            <div className="stage" style={{ backgroundImage: checker(PINK, ORANGE) }}>
              <AskDemo />
            </div>
            <div className="caption">
              <h2>Ask</h2>
              <p>Anyone can ask a question in plain English and get validated, read-only SQL with its result. Then try asking it to delete something.</p>
            </div>
          </div>
        </section>

        {/* 6 · TRUST + CTA */}
        <section id="trust" className="sec trust">
          <h2 className="big">Built to be trusted with the keys to nothing.</h2>
          <div className="tiles">
            {TRUST.map((x) => (
              <article key={x.t} className="tile">
                <span className="tile-pat" style={{ backgroundImage: x.bg }} aria-hidden />
                <h3>{x.t}</h3>
                <p>{x.d}</p>
              </article>
            ))}
          </div>
          <div className="final" style={{ backgroundImage: checker(GREEN, YELLOW) }}>
            <div className="final-box">
              <h2>Connect a database. Get the audit by lunch.</h2>
              <div className="cta">
                <a className="btn btn-ink" href={DEMO}>Open the app</a>
                <a className="btn btn-line" href={GITHUB}>Self-host it</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer github={GITHUB} demo={DEMO} />
    </>
  );
}

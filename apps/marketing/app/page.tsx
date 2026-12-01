import Sculpture from "@/components/Sculpture";
import { Symbol, Wordmark } from "@/components/Logo";
import { AdvisorVisual, AskVisual, GraphVisual, InsightsVisual, InspectVisual } from "@/components/visuals";

const GITHUB = "https://github.com/Viral-Sachde/SQLSage";
const DEMO = process.env.NEXT_PUBLIC_DEMO_URL ?? "http://localhost:3000";

type Spec = [string, string][];

const CHAPTERS: { n: string; name: string; title: string; story: string[]; spec: Spec; visual: React.ReactNode }[] = [
  {
    n: "01",
    name: "Connect",
    title: "It begins with a key that can only read.",
    story: [
      "You hand SQLsage a connection string for a role that can read and nothing else. Within seconds it walks the system catalogs: every table, column, key, index, row estimate and size.",
      "It does not read your rows to do this. It reads the shape of your data, not the data itself.",
    ],
    spec: [
      ["Input", "PostgreSQL connection string for a read-only role"],
      ["Captured", "Tables, columns, types, primary and foreign keys, indexes, row estimates, on-disk size"],
      ["Not captured", "Row data"],
      ["Source", "pg_catalog and information_schema"],
      ["Output", "A versioned SchemaSnapshot"],
    ],
    visual: <InspectVisual />,
  },
  {
    n: "02",
    name: "Understand",
    title: "Then it draws the map, and marks which roads are real.",
    story: [
      "Tables become nodes and relationships become edges. Foreign keys are drawn as verified fact.",
      "Where a column like account_id clearly points somewhere but no constraint exists, SQLsage draws that too, as a dashed line with a confidence score and the reason behind it. A guess is never presented as a fact.",
    ],
    spec: [
      ["Verified edges", "Declared foreign key constraints · confidence 1.0"],
      ["Inferred edges", "Column name and key type agreement · confidence 0.5 to 0.8"],
      ["Traversal", "Shortest join path between any two tables"],
      ["Scoping", "N-hop neighborhoods keep model context small and relevant"],
    ],
    visual: <GraphVisual />,
  },
  {
    n: "03",
    name: "Ask",
    title: "Now anyone can ask, and every answer shows its work.",
    story: [
      "A product lead types a question in plain English. SQLsage finds the relevant tables, follows the verified join path and writes the query.",
      "Before anything touches the database, the SQL is checked against strict rules. It then runs inside a read-only transaction with a timeout and a row limit, and the result comes back with an explanation and its caveats.",
    ],
    spec: [
      ["Pipeline", "Scope → generate → validate → execute → explain"],
      ["Validation", "Single statement, SELECT or WITH only, no writes, no row locks, no unsafe functions"],
      ["Execution", "Read-only transaction · statement timeout · row limit"],
      ["Recovery", "Up to two regenerations when validation fails"],
    ],
    visual: <AskVisual />,
  },
  {
    n: "04",
    name: "Advise",
    title: "It notices what is missing, and says how sure it is.",
    story: [
      "Tell SQLsage you are building a subscription product and it reviews the schema with that in mind: no status history for churn analysis, an unindexed foreign key on a large table, a log with no primary key.",
      "Every suggestion carries its evidence. Measured findings come from catalogs and statistics; speculative ones are labelled as such. Nothing is applied without you.",
    ],
    spec: [
      ["Checks", "Missing primary keys, unindexed join columns, undeclared relationships, naming drift"],
      ["Use-case review", "Model-assisted suggestions scoped to a stated product type"],
      ["Evidence", "Measured or speculative, on every item"],
      ["Changes", "DDL is proposed and explained, never executed"],
    ],
    visual: <AdvisorVisual />,
  },
  {
    n: "05",
    name: "Decide",
    title: "Finally, it helps you choose what to measure.",
    story: [
      "From your schema and your use case, SQLsage proposes the metrics your data can genuinely support, each with a reason and a query ready to run.",
      "Not a generic dashboard. A starting point built on your own tables.",
    ],
    spec: [
      ["Input", "A use case in plain language"],
      ["Output", "Up to six metrics, each with rationale and validated SQL"],
      ["Constraint", "Only metrics the current schema can answer"],
    ],
    visual: <InsightsVisual />,
  },
];

const FORMATS = [
  ["Web app", "Schema graph, chat, recommendations and query explorer", "Build first"],
  ["Node.js SDK", "Integrate SQLsage into your own products and agents", "Alongside core"],
  ["CLI", "Inspect a database from the terminal and run AI analysis", "Early"],
  ["Self-hosted server", "Keep metadata, queries and AI processing in your infrastructure", "Core capability"],
  ["VS Code extension", "Explore schemas and ask questions inside the editor", "Later"],
];

const LAYERS = [
  ["Interfaces", "Web app · CLI · Node.js SDK"],
  ["SQLsage Core", "Schema introspection · Metadata graph · Query planning · Recommendations"],
  ["AI orchestration", "Schema analyst · SQL agent · Performance advisor · Business analyst"],
  ["Database adapters", "PostgreSQL · MySQL (planned) · SQLite (planned)"],
  ["Your database", "Accessed through a read-only role. Never uploaded."],
];

const EGRESS = [
  ["none", "No", "No", "Local models only; regulated environments"],
  ["schema", "Yes", "No", "Default; hosted models see structure, never values"],
  ["schema+results", "Yes", "Yes", "Hosted models may explain returned rows"],
];

const GUARANTEES = [
  ["G-01", "Read-only access", "SQLsage connects through a read-only role and wraps every query in a read-only transaction."],
  ["G-02", "Validated SQL", "Statements are rejected unless they are a single SELECT or WITH with no writes, locks or unsafe functions."],
  ["G-03", "Bounded execution", "Every query carries a statement timeout and a row limit, configured per deployment."],
  ["G-04", "Controlled egress", "An explicit policy decides whether metadata or results may reach an external model."],
  ["G-05", "No silent changes", "Schema changes are proposed as DDL with rationale and evidence. They are never applied automatically."],
  ["G-06", "Honest provenance", "Verified facts and inferred knowledge are always labelled differently, in every interface."],
];

const REPO = [
  ["apps/web", "Next.js dashboard"],
  ["apps/marketing", "This site"],
  ["apps/server", "NestJS API"],
  ["apps/cli", "Terminal interface"],
  ["packages/core", "SQL validation, deterministic advisor, schema description"],
  ["packages/ai", "Model providers and agents"],
  ["packages/graph", "Schema graph, inferred relationships, traversal"],
  ["packages/adapter-postgres", "PostgreSQL introspection and guarded execution"],
  ["packages/sdk", "Public Node.js SDK"],
  ["packages/shared", "Types and guardrail defaults"],
];

const ROADMAP = [
  ["Now · v0.1", ["PostgreSQL introspection and schema graph", "Validated natural-language queries", "Deterministic and use-case advisors", "CLI, SDK, server and web app"]],
  ["Next", ["Performance advisor from EXPLAIN and pg_stat_statements", "Metadata store with snapshot history and diffs", "Saved questions and shared insights"]],
  ["Later", ["MySQL and SQLite adapters", "VS Code extension", "Team permissions and audit trail"]],
] as const;

function SpecList({ rows }: { rows: Spec }) {
  return (
    <dl className="spec">
      {rows.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Home() {
  return (
    <>
      <header className="nav">
        <div className="nav-inner">
          <a href="#top" aria-label="SQLsage home">
            <Wordmark />
          </a>
          <nav className="nav-links" aria-label="Primary">
            <a href="#story">Story</a>
            <a href="#specification">Specification</a>
            <a href="#security">Security</a>
            <a href="#roadmap">Roadmap</a>
          </nav>
          <div className="nav-cta">
            <a href={GITHUB} className="btn btn-quiet">GitHub</a>
            <a href={DEMO} className="btn btn-primary">Open demo</a>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <p className="mono-label">SQLsage · Database intelligence</p>
              <h1>
                Your database,
                <br />
                understood.
              </h1>
              <p className="lede">
                SQLsage reads your schema, maps every relationship, turns plain questions into validated SQL and tells
                you what your data model is missing. It runs in your infrastructure, connects read-only, and works with
                the model you choose.
              </p>
              <div className="actions">
                <a href={DEMO} className="btn btn-primary btn-lg">Explore the demo</a>
                <a href="#story" className="btn btn-outline btn-lg">Read the story</a>
              </div>
              <ul className="facts">
                <li>PostgreSQL first</li>
                <li>Read-only by construction</li>
                <li>Self-hosted</li>
                <li>TypeScript SDK</li>
              </ul>
            </div>
            <figure className="hero-figure">
              <Sculpture />
              <figcaption className="mono-dim">Fig. 01 · The SQLsage symbol in liquid chrome</figcaption>
            </figure>
          </div>
        </section>

        {/* Prologue */}
        <section className="prologue" id="story">
          <div className="wrap prologue-grid">
            <div>
              <p className="mono-label">Prologue</p>
              <h2>Every database is a story nobody wrote down.</h2>
            </div>
            <div className="prose">
              <p>
                It starts the same way everywhere. A product ships, a schema grows, and every table records a decision
                someone made on an ordinary afternoon. Three years later there are 140 tables, two naming conventions, a
                column called <code>status</code> that means four different things, and one engineer who remembers why.
              </p>
              <p>
                The data is all there. The meaning is not. Questions that should take a minute take a ticket. Dashboards
                rest on guesses about how tables join. Performance problems are found by customers first.
              </p>
              <p className="prose-strong">SQLsage reads that story back to you, accurately, and helps you write the next chapter.</p>
              <div className="problem">
                <p className="mono-label">The problem, stated plainly</p>
                <ol>
                  <li>Schema knowledge lives in people, not in systems.</li>
                  <li>Relationships are implied by naming more often than enforced by constraints.</li>
                  <li>Ad hoc questions require both SQL fluency and tribal context.</li>
                  <li>Design and performance issues surface late, in production.</li>
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Chapters */}
        <section className="chapters">
          {CHAPTERS.map((c) => (
            <article key={c.n} className="chapter">
              <div className="wrap chapter-grid">
                <div className="chapter-text">
                  <div className="chapter-mark">
                    <span className="chapter-n">{c.n}</span>
                    <span className="mono-label">{c.name}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <div className="prose">
                    {c.story.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                  <SpecList rows={c.spec} />
                </div>
                <div className="chapter-visual">{c.visual}</div>
              </div>
            </article>
          ))}
        </section>

        {/* Specification */}
        <section className="specification" id="specification">
          <div className="wrap">
            <header className="section-head">
              <p className="mono-label">Specification</p>
              <h2>The details, stated formally.</h2>
              <p className="lede">
                SQLsage is a TypeScript platform built around one reusable core. Every interface is a thin layer over the
                same intelligence, so the SDK never has to call the web API to analyze a schema.
              </p>
            </header>

            <div className="spec-block">
              <div className="spec-index"><span>§1</span> Product formats</div>
              <div className="table-wrap">
                <table className="data spec-table">
                  <thead>
                    <tr><th>Format</th><th>Best for</th><th>Priority</th></tr>
                  </thead>
                  <tbody>
                    {FORMATS.map(([f, b, p]) => (
                      <tr key={f}>
                        <td className="strong">{f}</td>
                        <td>{b}</td>
                        <td><span className={`tag ${p === "Build first" || p === "Core capability" ? "tag-signal" : ""}`}>{p}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="spec-block">
              <div className="spec-index"><span>§2</span> Architecture</div>
              <ol className="layers">
                {LAYERS.map(([name, desc], i) => (
                  <li key={name} className={i === LAYERS.length - 1 ? "layer layer-base" : "layer"}>
                    <span className="layer-i">L{i + 1}</span>
                    <span className="layer-name">{name}</span>
                    <span className="layer-desc">{desc}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="spec-block">
              <div className="spec-index"><span>§3</span> Repository</div>
              <div className="table-wrap">
                <table className="data spec-table repo">
                  <tbody>
                    {REPO.map(([path, desc]) => (
                      <tr key={path}>
                        <td><code>{path}</code></td>
                        <td>{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="spec-block">
              <div className="spec-index"><span>§4</span> Using the SDK</div>
              <pre className="code">
                <code>
                  <span className="t-kw">import</span> {"{ SQLsage, AnthropicProvider }"} <span className="t-kw">from</span> <span className="t-str">&quot;@sqlsage/sdk&quot;</span>;{"\n\n"}
                  <span className="t-kw">const</span> sage = <span className="t-kw">new</span> SQLsage({"{"}{"\n"}
                  {"  "}database: process.env.DATABASE_URL,{"\n"}
                  {"  "}provider: <span className="t-kw">new</span> AnthropicProvider(),{"\n"}
                  {"  "}guardrails: {"{"} egress: <span className="t-str">&quot;schema&quot;</span>, rowLimit: <span className="t-num">500</span> {"}"},{"\n"}
                  {"}"});{"\n\n"}
                  <span className="t-kw">const</span> {"{ sql, result }"} = <span className="t-kw">await</span> sage.ask(<span className="t-str">&quot;Weekly active accounts by plan&quot;</span>);
                </code>
              </pre>
            </div>
          </div>
        </section>

        {/* Security */}
        <section className="security" id="security">
          <div className="wrap">
            <header className="section-head">
              <p className="mono-label">Security model</p>
              <h2>Your data does not have to leave.</h2>
              <p className="lede">
                The application and its metadata run in your infrastructure. SQLsage never requires uploading your database
                to an AI provider, and you decide exactly what may cross the boundary.
              </p>
            </header>

            <div className="spec-block">
              <div className="spec-index"><span>§5</span> Egress policy</div>
              <div className="table-wrap">
                <table className="data spec-table">
                  <thead>
                    <tr><th>Policy</th><th>Schema metadata leaves</th><th>Query results leave</th><th>Typical use</th></tr>
                  </thead>
                  <tbody>
                    {EGRESS.map(([p, s, r, u]) => (
                      <tr key={p}>
                        <td><code>{p}</code></td>
                        <td>{s}</td>
                        <td>{r}</td>
                        <td>{u}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="spec-block">
              <div className="spec-index"><span>§6</span> Guarantees</div>
              <div className="guarantees">
                {GUARANTEES.map(([id, t, d]) => (
                  <div key={id} className="guarantee">
                    <span className="mono-dim">{id}</span>
                    <h4>{t}</h4>
                    <p>{d}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="spec-block">
              <div className="spec-index"><span>§7</span> Model providers</div>
              <dl className="spec spec-wide">
                <div><dt>Anthropic Claude</dt><dd>Hosted. Default model claude-opus-5-5, with server-side refusal fallback.</dd></div>
                <div><dt>Ollama</dt><dd>Local. Any model you run inside your network; nothing leaves it.</dd></div>
                <div><dt>Custom</dt><dd>Any provider that implements the LLMProvider interface.</dd></div>
              </dl>
            </div>
          </div>
        </section>

        {/* Roadmap */}
        <section className="roadmap" id="roadmap">
          <div className="wrap">
            <header className="section-head">
              <p className="mono-label">Roadmap</p>
              <h2>PostgreSQL first, done properly.</h2>
            </header>
            <div className="roadmap-grid">
              {ROADMAP.map(([phase, items], i) => (
                <div key={phase} className={`phase ${i === 0 ? "phase-now" : ""}`}>
                  <span className="phase-name">{phase}</span>
                  <ul>
                    {items.map((it) => (
                      <li key={it}>{it}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Epilogue */}
        <section className="epilogue">
          <div className="wrap epilogue-inner">
            <Symbol size={44} className="epilogue-mark" />
            <p className="mono-label">Epilogue</p>
            <h2>Not merely chat with your database.</h2>
            <p className="lede">
              The opportunity is helping developers understand what their database means, what it is missing, and how to
              use it to make better decisions.
            </p>
            <div className="actions center">
              <a href={DEMO} className="btn btn-primary btn-lg">Explore the demo</a>
              <a href={GITHUB} className="btn btn-outline btn-lg">View on GitHub</a>
            </div>
            <p className="principle">Precision in the product. Fluidity in the identity. Clarity in every decision.</p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <Wordmark />
          <span className="mono-dim">AI-powered database intelligence · Open source · Self-hosted</span>
          <a href={GITHUB} className="mono-dim footer-link">github.com/Viral-Sachde/SQLSage</a>
        </div>
      </footer>
    </>
  );
}

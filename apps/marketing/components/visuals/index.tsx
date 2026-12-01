import { Sql } from "../Sql";

export function InspectVisual() {
  return (
    <div className="term">
      <div className="term-bar">
        <span className="term-dots"><i /><i /><i /></span>
        <span className="mono-label">zsh · sqlsage</span>
      </div>
      <pre className="term-body">
        <span className="t-dim">$</span> sqlsage inspect --url $SQLSAGE_DATABASE_URL{"\n"}
        <span className="t-ok">✓</span> Connected as <b>sqlsage_readonly</b> <span className="t-dim">(read-only)</span>{"\n"}
        <span className="t-ok">✓</span> Snapshot captured in <b>412 ms</b>{"\n\n"}
        <b>demo_saas</b>  <span className="t-dim">10 tables · 9 relationships · 14 indexes</span>{"\n\n"}
        <span className="t-dim">TABLE                     COLS        ROWS</span>{"\n"}
        public.events               5   8,214,330{"\n"}
        public.audit_log            4     320,118{"\n"}
        public.invoices             6      61,204{"\n"}
        public.payments             5      59,877{"\n"}
        public.customers            5       5,412{"\n"}
        <span className="t-dim">… 5 more</span>
      </pre>
    </div>
  );
}

const NODES = [
  { id: "accounts", x: 24, y: 120, cols: ["id", "name", "plan_id"] },
  { id: "customers", x: 214, y: 40, cols: ["id", "account_id", "email"] },
  { id: "invoices", x: 404, y: 40, cols: ["id", "customer_id", "amount_cents"] },
  { id: "payments", x: 404, y: 196, cols: ["id", "invoice_id", "status"] },
  { id: "events", x: 214, y: 196, cols: ["id", "account_id", "type"] },
];
const EDGES: { a: string; b: string; inferred?: boolean; fromRow: number; toRow?: number }[] = [
  { a: "customers", b: "accounts", fromRow: 1 },
  { a: "invoices", b: "customers", fromRow: 1 },
  { a: "payments", b: "invoices", fromRow: 1 },
  { a: "events", b: "accounts", fromRow: 1, inferred: true },
];
const NW = 150;
const ROW = 20;
const HEAD = 30;

export function GraphVisual() {
  const pos = Object.fromEntries(NODES.map((n) => [n.id, n]));
  return (
    <figure className="figure">
      <svg viewBox="0 0 580 290" className="graph-art" role="img" aria-label="Schema graph. Solid lines are verified foreign keys; the dashed line from events to accounts is inferred.">
        {EDGES.map((e) => {
          const a = pos[e.a];
          const b = pos[e.b];
          let d: string;
          let x2: number;
          let y2: number;
          if (a.x === b.x) {
            // stacked vertically: leave from the top of the lower node, enter the bottom of the upper one
            const x = a.x + NW / 2;
            const yTop = a.y;
            const yBottom = b.y + HEAD + b.cols.length * ROW + 6;
            x2 = x;
            y2 = yBottom;
            d = `M${x},${yTop} C${x},${(yTop + yBottom) / 2} ${x},${(yTop + yBottom) / 2} ${x},${yBottom}`;
          } else {
            const y1 = a.y + HEAD + e.fromRow * ROW + ROW / 2;
            y2 = b.y + HEAD + ROW / 2;
            const leftToRight = a.x > b.x;
            const x1 = leftToRight ? a.x : a.x + NW;
            x2 = leftToRight ? b.x + NW : b.x;
            const mx = (x1 + x2) / 2;
            d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
          }
          return (
            <g key={e.a + e.b}>
              <path d={d} className={e.inferred ? "edge edge-inf" : "edge"} />
              <circle cx={x2} cy={y2} r="3" className={e.inferred ? "edge-end-inf" : "edge-end"} />
            </g>
          );
        })}
        {NODES.map((n) => (
          <g key={n.id} transform={`translate(${n.x},${n.y})`}>
            <rect width={NW} height={HEAD + n.cols.length * ROW + 6} rx="6" className="node" />
            <text x="12" y="20" className="node-title">{n.id}</text>
            <line x1="0" x2={NW} y1={HEAD} y2={HEAD} className="node-rule" />
            {n.cols.map((c, i) => (
              <g key={c}>
                <text x="12" y={HEAD + i * ROW + 14} className="node-col">{c}</text>
                {i === 0 && <text x={NW - 12} y={HEAD + 14} textAnchor="end" className="node-key">PK</text>}
                {c.endsWith("_id") && <text x={NW - 12} y={HEAD + i * ROW + 14} textAnchor="end" className="node-key">FK</text>}
              </g>
            ))}
          </g>
        ))}
      </svg>
      <figcaption className="legend">
        <span><i className="lg-solid" /> Verified · foreign key constraint</span>
        <span><i className="lg-dash" /> Inferred · 80% confidence</span>
      </figcaption>
    </figure>
  );
}

export function AskVisual() {
  return (
    <div className="panel ask-panel">
      <div className="ask-q">
        <span className="mono-label">Question</span>
        <p>Which customers generated the most revenue last quarter?</p>
      </div>
      <div className="ask-sec">
        <div className="ask-sec-head">
          <span className="mono-label">Plan</span>
        </div>
        <div className="chips">
          <span className="chip">customers</span>
          <span className="chip-join">→</span>
          <span className="chip">invoices</span>
          <span className="chip chip-muted">verified join</span>
        </div>
      </div>
      <div className="ask-sec">
        <div className="ask-sec-head">
          <span className="mono-label">SQL</span>
          <span className="status-ok">Validated · read-only</span>
        </div>
        <Sql
          code={`select c.name, sum(i.amount_cents) / 100.0 as revenue
from public.customers c
join public.invoices i on i.customer_id = c.id
where i.paid_at >= date_trunc('quarter', now()) - interval '3 months'
  and i.paid_at <  date_trunc('quarter', now())
group by c.name
order by revenue desc
limit 3`}
        />
      </div>
      <div className="ask-sec">
        <div className="ask-sec-head">
          <span className="mono-label">Result</span>
          <span className="mono-dim">3 rows · 38 ms</span>
        </div>
        <table className="data">
          <thead>
            <tr><th>name</th><th className="num">revenue</th></tr>
          </thead>
          <tbody>
            <tr><td>Northwind Labs</td><td className="num">$184,220.00</td></tr>
            <tr><td>Acme Freight</td><td className="num">$151,904.50</td></tr>
            <tr><td>Halcyon Health</td><td className="num">$122,375.25</td></tr>
          </tbody>
        </table>
      </div>
      <div className="ask-sec">
        <span className="mono-label">Explanation</span>
        <p className="explain">Revenue is concentrated: these three accounts produced 31% of paid invoices last quarter.</p>
        <p className="caveat">Caveat · refunds are not modelled, so figures are gross.</p>
      </div>
    </div>
  );
}

const RECS = [
  { sev: "High", title: "public.audit_log has no primary key", ev: "Measured" },
  { sev: "Medium", title: "Index public.invoices (customer_id)", ev: "Measured", sql: "create index concurrently on public.invoices (customer_id);" },
  { sev: "Low", title: "Track subscription status history for churn", ev: "Speculative" },
  { sev: "Info", title: "Declare events.account_id as a foreign key", ev: "Speculative" },
];

export function AdvisorVisual() {
  return (
    <div className="panel">
      <div className="panel-head">
        <span className="mono-label">Recommendations</span>
        <span className="mono-dim">4 open · 0 applied</span>
      </div>
      {RECS.map((r) => (
        <div key={r.title} className="rec">
          <span className={`sev sev-${r.sev.toLowerCase()}`}>{r.sev}</span>
          <div className="rec-body">
            <span className="rec-title">{r.title}</span>
            {r.sql && <code className="rec-sql">{r.sql}</code>}
          </div>
          <span className={`ev ${r.ev === "Measured" ? "ev-m" : ""}`}>{r.ev}</span>
        </div>
      ))}
    </div>
  );
}

function Spark({ data }: { data: number[] }) {
  const w = 120;
  const h = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * (w - 8) + 4, h - 4 - ((v - min) / (max - min || 1)) * (h - 10)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
  const last = pts[pts.length - 1];
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      <path d={`${d}L${last[0]},${h}L4,${h}Z`} className="spark-area" />
      <path d={d} className="spark-line" />
      <circle cx={last[0]} cy={last[1]} r="4" className="spark-dot" />
    </svg>
  );
}

const METRICS = [
  { name: "Trial to paid conversion", value: "27.2%", delta: "+3.1 pts", data: [19, 21, 20, 22, 24, 23, 25, 27] },
  { name: "Net revenue retention", value: "112%", delta: "+4 pts", data: [101, 103, 104, 106, 105, 108, 110, 112] },
  { name: "Accounts at risk", value: "38", delta: "−6", data: [52, 50, 49, 47, 44, 45, 41, 38] },
];

export function InsightsVisual() {
  return (
    <div className="metrics">
      {METRICS.map((m) => (
        <div key={m.name} className="panel metric">
          <span className="mono-label">{m.name}</span>
          <div className="metric-row">
            <span className="metric-value">{m.value}</span>
            <Spark data={m.data} />
          </div>
          <span className="mono-dim">{m.delta} vs previous 8 weeks</span>
        </div>
      ))}
    </div>
  );
}

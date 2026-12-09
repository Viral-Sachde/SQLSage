"use client";

import { useState } from "react";

const TABS: { id: string; name: string; tag: string; code: string; note: string }[] = [
  {
    id: "cli", name: "CLI", tag: "terminal",
    code: `$ export SQLSAGE_DATABASE_URL=postgres://sage_readonly@db/prod

$ sqlsage inspect
$ sqlsage path orders customers
$ sqlsage advise --for "checkout is slow at peak"
$ sqlsage ask "top 5 customers by revenue this year" --explain`,
    note: "Every command takes --json for scripts and CI.",
  },
  {
    id: "sdk", name: "SDK", tag: "node.js",
    code: `import { SQLsage } from "@sqlsage/sdk";

const sage = new SQLsage({
  database: process.env.SQLSAGE_DATABASE_URL,
  provider: SQLsage.providerFromEnv(),
});

const recs = await sage.advise();
const path = await sage.joinPath("order_items", "customers");
const answer = await sage.ask("late shipments by carrier", { explain: true });`,
    note: "Bring your own adapter to point it at any data source.",
  },
  {
    id: "web", name: "Web app", tag: "self-hosted",
    code: `$ docker compose up          # API on :4000
$ npm run dev:web            # UI on :3000

  ▸ Schema graph
  ▸ Ask your data
  ▸ Audit + advisor`,
    note: "The same engine behind a UI your whole team can use.",
  },
];

export default function Interfaces() {
  const [t, setT] = useState(0);
  const tab = TABS[t];
  return (
    <div className="win wide ifaces">
      <div className="win-bar">
        <span>THREE WAYS IN</span>
        <div className="seg" role="tablist">
          {TABS.map((x, i) => (
            <button key={x.id} role="tab" aria-selected={i === t} className={i === t ? "on" : ""} onClick={() => setT(i)}>{x.name}</button>
          ))}
        </div>
      </div>
      <div className="win-body">
        <pre className="sql term"><code>{tab.code}</code></pre>
        <p className="ifoot"><span className="mono tagg">{tab.tag.toUpperCase()}</span>{tab.note}</p>
      </div>
    </div>
  );
}

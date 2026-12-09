import { Wordmark } from "./Logo";

const TILES: [string, string][] = [
  ["S", "#FF63A5"], ["Q", "#038CFF"], ["L", "#FFD21F"], ["s", "#22D17B"], ["a", "#FF8F14"], ["g", "#00C2FF"], ["e", "#ffffff"],
];
const PROMISES: [string, string, string][] = [
  ["writes_to_your_db", "false", "r"],
  ["auto_applied_fixes", "0", "r"],
  ["rows_uploaded", "0", "r"],
  ["you_decide", "true", "g"],
];

export default function Footer({ github, demo }: { github: string; demo: string }) {
  return (
    <footer className="foot">
      <div className="foot-stripe" aria-hidden>
        {["#FF63A5", "#FF8F14", "#FFD21F", "#22D17B", "#00C2FF", "#038CFF"].map((c) => (
          <i key={c} style={{ background: c }} />
        ))}
      </div>

      <div className="foot-grid">
        <div className="foot-q">
          <p className="mono foot-eyebrow">WHAT SQLSAGE PROMISES</p>
          <pre className="foot-sql mono"><span className="k">SELECT</span> * <span className="k">FROM</span> sqlsage.promises;</pre>
          <table className="foot-table mono">
            <thead>
              <tr><th>promise</th><th>value</th></tr>
            </thead>
            <tbody>
              {PROMISES.map(([k, v, c]) => (
                <tr key={k}><td>{k}</td><td className={c}>{v}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="mono foot-meta">(4 rows) · read-only · 0 ms</p>
        </div>

        <nav className="foot-links" aria-label="Footer">
          <p className="mono foot-eyebrow">PRODUCT</p>
          <a href="/#audit">Audit</a>
          <a href="/#optimize">Optimize</a>
          <a href="/#scale">Scale</a>
          <a href="/#ask">Ask</a>
        </nav>
        <nav className="foot-links" aria-label="Company">
          <p className="mono foot-eyebrow">COMPANY</p>
          <a href="/features">Features</a>
          <a href="/about">About</a>
          <a href="/security">Security</a>
          <a href="/contact">Contact</a>
        </nav>
        <nav className="foot-links" aria-label="Elsewhere">
          <p className="mono foot-eyebrow">ELSEWHERE</p>
          <a href={demo}>Open the app</a>
          <a href={github}>GitHub ↗</a>
          <a href={`${github}#readme`}>Docs ↗</a>
        </nav>
      </div>

      <div className="foot-mark" aria-label="SQLsage">
        {TILES.map(([l, c], i) => (
          <span key={i} style={{ background: c }}><b>{l}</b></span>
        ))}
      </div>

      <div className="foot-base mono">
        <Wordmark className="inv" />
        <span>ANY DATABASE · ANY DATA SERVICE</span>
        <span>BUILT TO READ, NEVER TO WRITE</span>
      </div>
    </footer>
  );
}

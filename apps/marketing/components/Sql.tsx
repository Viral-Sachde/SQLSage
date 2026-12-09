const KEYWORDS = new Set(
  "select from where join left right inner outer on group by order limit as and or not in is null with having count sum avg min max filter interval now date_trunc desc asc distinct case when then else end union all over partition coalesce offset fetch next rows only top exists extract like create index concurrently table alter add constraint foreign key references drop delete update set unique valid validate including partition range insert into values returning".split(" "),
);
const FUNCS = new Set("count sum avg min max now date_trunc coalesce round extract year month lower".split(" "));

/** Minimal, dependency-free SQL highlighter for readable code blocks. */
export function Sql({ code }: { code: string }) {
  const parts = code.split(/('(?:[^']|'')*'|--[^\n]*|\b\d+(?:\.\d+)?\b|\b[a-z_][a-z0-9_]*\b)/gi);
  return (
    <pre className="sql">
      <code>
        {parts.map((p, i) => {
          if (!p) return null;
          const low = p.toLowerCase();
          if (p.startsWith("--")) return <span key={i} className="t-com">{p}</span>;
          if (p.startsWith("'")) return <span key={i} className="t-str">{p}</span>;
          if (/^\d/.test(p)) return <span key={i} className="t-num">{p}</span>;
          if (FUNCS.has(low) && parts[i + 1]?.startsWith("(")) return <span key={i} className="t-fn">{p}</span>;
          if (KEYWORDS.has(low)) return <span key={i} className="t-kw">{p}</span>;
          return p;
        })}
      </code>
    </pre>
  );
}

import { site } from "@/content/site";

type Row = (typeof site.results.rows)[number];

// One competition: the achievement first, the overall rank as a small line at the foot.
function Tile({ r }: { r: Row }) {
  const feature = "feature" in r && !!r.feature;
  const num = /^\d/.test(r.big);
  const tags = "tags" in r && r.tags ? r.tags : [];
  return (
    <div className={`rk-tile${feature ? " feature" : ""}`}>
      <span className="rk-ev">{r.event} <i>{r.year}</i></span>
      <b className={num ? "rk-big n" : "rk-big w"}>{feature && <span className="rk-star" aria-hidden>★</span>}<span className={num ? "rk-num" : ""}>{r.big.split("/")[0]}</span>{r.big.includes("/") && <small>/{r.big.split("/")[1]}</small>}</b>
      <span className="rk-what">{r.what}</span>
      {"entry" in r && r.entry && <span className="rk-entry">{r.entry}</span>}
      {tags.filter((t) => t.startsWith("★")).map((t) => <span className="rk-tag star" key={t}><i aria-hidden>★</i>{t.slice(1).trim()}</span>)}
      {tags.some((t) => !t.startsWith("★")) && <span className="rk-tags">{tags.filter((t) => !t.startsWith("★")).map((t) => <span className="rk-tag" key={t}>{t}</span>)}</span>}
      <span className="rk-line"><span className="rk-ov">Overall</span><em className="rk-num">{r.line.split(" of ")[0]}</em><small> / {r.line.split(" of ")[1]}</small></span>
    </div>
  );
}

// Competition results: one dark feature tile, then the others as open columns (a swipe row on a phone).
export function Results() {
  const { results } = site;
  const isFeature = (r: Row) => "feature" in r && !!r.feature;
  return (
    <div className="bubble">
      <h2 className="mid">Competition results</h2>
      {results.summary && <p className="rk-sum">{results.summary}</p>}
      <div className="rk">
        {results.rows.filter(isFeature).map((r) => <Tile r={r} key={r.event + r.year} />)}
        <div className="rk-row">
          {results.rows.filter((r) => !isFeature(r)).map((r) => <Tile r={r} key={r.event + r.year} />)}
        </div>
      </div>
      <p className="label source-line">
        Source: <a href={results.sourceUrl}>{results.sourceLabel}</a>, {results.sourceChecked}. {results.entryNote}
      </p>
    </div>
  );
}

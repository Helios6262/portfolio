import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { Photo } from "@/components/Photo";

// Schools as folding rows, in one bubble.
export function Education() {
  const { education } = site;
  return (
    <div className={`side edu bubble${education.image ? "" : " solo"}`}>
      <div>
        <h2 className="mid">Education</h2>
        <div className="rows">
          {education.entries.map((e) => (
            <details className="fold" key={e.title}>
              <summary>
                <span className="row-main"><b><Rich text={e.title} /></b><span><Rich text={e.lines[0]} /></span></span>
                <span className="more" aria-hidden="true" />
              </summary>
              <div className="fold-body">
                {e.lines.slice(1).map((l) => <span key={l}><Rich text={l} /></span>)}
                <p><Rich text={e.text} /></p>
              </div>
            </details>
          ))}
        </div>
      </div>
      {education.image && (
        <div className="photos">
          <Photo className="wide-photo" src={education.image} hint={education.imageHint} alt="" />
        </div>
      )}
    </div>
  );
}

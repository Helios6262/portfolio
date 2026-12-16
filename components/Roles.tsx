import { Rich } from "@/components/Rich";
import { LoopVideo } from "@/components/LoopVideo";

// A role as written in content/site.ts. The shape is spelled out here (not read off the data),
// so a role may carry photos and video even when no role in the list has any right now.
type Media = { src: string; alt: string; poster?: string; sound?: boolean };
export type Role = {
  id?: string;
  group?: string;
  title: string;
  org: string;
  dates: string;
  text?: string;
  points?: string[];
  media?: Media[];
};

// One role is one line. The detail opens on click, so a list of roles stays short.
// open: the role starts unfolded.
export function RoleRow({ e, open }: { e: Role; open?: boolean }) {
  const points = e.points ?? [];
  const media = e.media ?? [];
  const hasMedia = media.length > 0;
  const id = e.id;
  const head = (
    <>
      <span className="label"><Rich text={e.dates} /></span>
      <span className="row-main">
        <b><Rich text={e.title} />{hasMedia && <span className="tag has-media">Photos and video</span>}</b>
        <span><Rich text={e.org} /></span>
      </span>
    </>
  );
  if (!e.text && points.length === 0) return <div className="fold" id={id}><div className="fold-line">{head}</div></div>;
  return (
    <details className="fold" id={id} open={open}>
      <summary>{head}<span className="more" aria-hidden="true" /></summary>
      <div className="fold-body">
        {e.text && <p><Rich text={e.text} /></p>}
        {points.length > 0 && (
          <ul className="points">
            {points.map((pt) => <li key={pt}><Rich text={pt} /></li>)}
          </ul>
        )}
        {hasMedia && (
          <div className="entry-media">
            {media.map((m) =>
              m.sound ? (
                <video key={m.src} className="wide" src={m.src} poster={m.poster} aria-label={m.alt} autoPlay muted loop controls playsInline preload="none" />
              ) : m.poster ? (
                <LoopVideo key={m.src} src={m.src} poster={m.poster} label={m.alt} />
              ) : (
                <img key={m.src} src={m.src} alt={m.alt} loading="lazy" />
              )
            )}
          </div>
        )}
      </div>
    </details>
  );
}

import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { LoopVideo } from "@/components/LoopVideo";

export type Role = (typeof site.experience.entries)[number];

// One role is one line. The detail opens on click, so a list of roles stays short.
// open: the role starts unfolded.
export function RoleRow({ e, open }: { e: Role; open?: boolean }) {
  const points = "points" in e && e.points ? e.points : [];
  const hasMedia = "media" in e && !!e.media;
  const id = "id" in e ? (e.id as string) : undefined;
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
        {"media" in e && e.media && (
          <div className="entry-media">
            {e.media.map((m) =>
              "sound" in m && m.sound ? (
                <video key={m.src} className="wide" src={m.src} poster={m.poster} aria-label={m.alt} autoPlay muted loop controls playsInline preload="none" />
              ) : "poster" in m && m.poster ? (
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

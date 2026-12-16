import { site } from "@/content/site";
import { Rich } from "@/components/Rich";
import { LoopVideo } from "@/components/LoopVideo";

// Service: volunteering. One card per cause: what I did in one large line, a few figures, and the pictures.
export function Service() {
  const { service } = site;
  return (
    <div className="bubble svc">
      <h2 className="mid">{service.title}</h2>
      {service.items.map((it, i) => (
        <article className="svc-card" key={it.id} id={it.id}>
          <div className="svc-body">
            <span className="label">{String(i + 1).padStart(2, "0")} · {it.dates}</span>
            <h3>{it.name}</h3>
            <span className="svc-org">{it.role} · {it.org}</span>
            <p className="svc-say"><Rich text={it.say} /></p>
            {it.numbers.length > 0 && (
              <dl className="svc-nums">
                {it.numbers.map((n) => <div key={n.label}><dt>{n.value}</dt><dd>{n.label}</dd></div>)}
              </dl>
            )}
            {it.text && <p className="svc-text"><Rich text={it.text} /></p>}
          </div>
          {it.media.length > 0 && (
            <div className="entry-media svc-media">
              {it.media.map((m) =>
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
        </article>
      ))}
    </div>
  );
}

"use client";
// A project's story as numbered steps. All step names stay visible in a row;
// one step at a time shows its clip or picture and a few sentences, so the page stays short.
import { useState } from "react";
import type { Chapter } from "@/content/projects";
import { Photo } from "./Photo";
import { Rich } from "./Rich";

export function Steps({ steps }: { steps: Chapter[] }) {
  const [i, setI] = useState(0);
  const s = steps[i];
  const last = steps.length - 1;
  return (
    <div className="steps">
      <div className="steps-rail" role="tablist" aria-label="Steps" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((st, n) => (
          <button key={st.title} type="button" role="tab" aria-selected={n === i} className={`step-tab${n < i ? " done" : ""}`} onClick={() => setI(n)}>
            <span className="step-n">{n + 1}</span>
            <span className="step-t"><Rich text={st.label ?? st.title} /></span>
          </button>
        ))}
      </div>
      <div className="steps-panel" role="tabpanel">
        <figure className="steps-media">
          {s.video ? (
            // key restarts the player when the step changes
            <video key={s.video} src={s.video} poster={s.poster ?? undefined} autoPlay muted loop playsInline preload="metadata" />
          ) : (
            <Photo key={s.image ?? i} src={s.image ?? null} hint={s.hint ?? "Photo or video"} alt="" />
          )}
        </figure>
        <div className="steps-text">
          <span className="label">Step {i + 1} of {steps.length}</span>
          <h4 key={`t${i}`} className="swap"><Rich text={s.title} /></h4>
          <p key={`p${i}`} className="swap"><Rich text={s.short ?? s.text} /></p>
          <div className="steps-nav">
            <button type="button" className="btn small" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous step">←</button>
            <button type="button" className="btn small" onClick={() => setI(Math.min(last, i + 1))} disabled={i === last} aria-label="Next step">Next step →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";
// PREVIEW ONLY, taken out before publishing: a small switch to try the looks of the Projects page (lib/looks.ts).
import { useEffect, useState } from "react";
import { FIRST_LOOK, LOOKS, LOOK_MAP } from "@/lib/looks";

function apply(k: string) {
  const v = LOOK_MAP[k] ?? LOOK_MAP[FIRST_LOOK];
  const d = document.documentElement;
  d.dataset.look = v[0];
  d.dataset.stage = v[1];
  if (v[2]) d.dataset.sel = v[2]; else delete d.dataset.sel;
  d.dataset.lk = k;
}

export function LookSwitch() {
  const [look, setLook] = useState(FIRST_LOOK);
  useEffect(() => {
    const k = document.documentElement.dataset.lk;
    const key = k && LOOK_MAP[k] ? k : FIRST_LOOK;
    apply(key);
    setLook(key);
  }, []);
  const pick = (k: string) => {
    apply(k);
    setLook(k);
    try { sessionStorage.setItem("look", k); } catch {}
    const u = new URL(location.href);
    u.searchParams.set("look", k);
    history.replaceState(history.state, "", u);
  };
  return (
    <div className="lookswitch" role="radiogroup" aria-label="Try a look">
      <span>Look</span>
      {LOOKS.map(([k, name]) => (
        <button key={k} type="button" role="radio" aria-checked={look === k} className={look === k ? "on" : ""} onClick={() => pick(k)}>{name}</button>
      ))}
    </div>
  );
}

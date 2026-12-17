// PREVIEW ONLY, taken out before publishing: the looks of the Projects page that the preview switch offers.
// A look is three things on <html>: data-look (the skin), data-stage (four groups side by side, or one big stage with
// tabs) and data-sel (how the window at rest in front is marked, on the Showroom). LOOK_SCRIPT sets them before the
// first paint, from ?look= or the last look tried in this tab.
export const LOOKS: [key: string, name: string, look: string, stage: string, sel: string][] = [
  ["holo", "Hologram", "holo", "grid", ""],
  ["glass", "Glass", "glass", "grid", ""],
  ["show-frame", "Showroom · Frame", "show", "big", "frame"],
  ["show-lock", "Showroom · Lock-on", "show", "big", "lock"],
  ["holo-stage", "Hologram · Big stage", "holo", "big", ""],
];
export const FIRST_LOOK = "show-frame";
export const LOOK_MAP: Record<string, [string, string, string]> = Object.fromEntries(LOOKS.map(([k, , l, st, se]) => [k, [l, st, se]]));

export const LOOK_SCRIPT = `(function(){var M=${JSON.stringify(LOOK_MAP)},k;try{var q=new URLSearchParams(location.search).get('look');k=q||sessionStorage.getItem('look');if(q)sessionStorage.setItem('look',q)}catch(e){}if(k==='show')k='show-frame';if(!M[k])k='${FIRST_LOOK}';var v=M[k],d=document.documentElement;d.dataset.look=v[0];d.dataset.stage=v[1];if(v[2])d.dataset.sel=v[2];else delete d.dataset.sel;d.dataset.lk=k})()`;

// "Is the page being scrolled right now?" Canvases on the page (3D viewers, the map) skip drawing while it is,
// so the phone spends every frame of a scroll on the scroll itself; they pick up again ~150 ms after it stops.
let until = 0;
let started = false;
export function isScrolling() {
  if (!started && typeof window !== "undefined") {
    started = true;
    // a touch that a canvas took for itself (it said no to the page) is not a scroll
    const mark = (e: Event) => { if (!e.defaultPrevented) until = performance.now() + 150; };
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("touchmove", mark, { passive: true });
  }
  return performance.now() < until;
}

// "Is the page being scrolled right now?" The map skips drawing while it is, so the phone spends those frames on
// the scroll itself; it picks up again ~150 ms after it stops. The 3D viewers keep turning, at a lower rate (Model3D).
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

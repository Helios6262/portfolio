"use client";
// A muted looping video that plays whenever it is on screen and rests when it is not.
// Every video on the page keeps moving while you look at it; the ones scrolled away stop decoding,
// so scrolling stays smooth.
import { useEffect, useRef } from "react";

type Props = { src: string; poster?: string; className?: string; label?: string; paused?: boolean };

export function LoopVideo({ src, poster, className, label, paused = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (paused) { v.pause(); return; }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (v.preload !== "auto") v.preload = "auto";
          v.play().catch(() => {});
        } else v.pause();
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [paused]);
  return <video ref={ref} className={className} src={src} poster={poster} aria-label={label} muted loop playsInline preload="none" />;
}

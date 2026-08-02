import { useEffect, useState } from "react";

/**
 * Cinematic hero background slideshow.
 * Performance strategy:
 *  - Only the first slide (lightweight webp of the blue truck) is rendered + eagerly
 *    loaded on first paint so the hero shows instantly.
 *  - The remaining slides are not mounted (and not downloaded) until the whole page
 *    has finished loading, after which the slow crossfade + Ken Burns rotation begins.
 */
// Intrinsic dimensions declared per slide so the browser knows the aspect
// ratio before the file downloads (prevents layout shift / CLS).
const SLIDES: { src: string; width: number; height: number }[] = [
  { src: "/gallery-images/one-world-van-lines-moving-truck-dallas-tx.webp", width: 1400, height: 467 },
  { src: "/gallery-images/long-distance-moving-truck-dfw-to-austin.jpg", width: 1400, height: 1050 },
  { src: "/gallery-images/fully-loaded-moving-truck-blue-blankets-secured-household-goods-dfw.jpg", width: 1050, height: 1400 },
  { src: "/gallery-images/moving-truck-loaded-dfw-professional-movers.jpg", width: 1053, height: 1400 },
  { src: "/gallery-images/one-world-van-lines-austin-tx-moving-company.jpg", width: 866, height: 862 },
];

export default function HeroBackdrop() {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);

  // Defer the cinematic effects until after the page has fully loaded.
  // Respect users who prefer reduced motion — keep a single static image.
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let timer: number | undefined;
    const begin = () => {
      timer = window.setTimeout(() => setStarted(true), 700);
    };
    if (document.readyState === "complete") {
      begin();
    } else {
      window.addEventListener("load", begin, { once: true });
    }
    return () => {
      window.removeEventListener("load", begin);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  // Advance slides only once the effects have started.
  useEffect(() => {
    if (!started) return;
    const id = window.setInterval(() => {
      setIndex(i => (i + 1) % SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, [started]);

  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      {SLIDES.map(({ src, width, height }, i) => {
        if (i !== 0 && !started) return null;
        const active = i === index;
        return (
          <img
            key={src}
            src={src}
            alt=""
            width={width}
            height={height}
            loading={i === 0 ? "eager" : "lazy"}
            fetchPriority={i === 0 ? "high" : "auto"}
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover will-change-[opacity,transform]"
            style={{
              opacity: active ? 1 : 0,
              transform: active ? "scale(1.09)" : "scale(1)",
              transition: "opacity 1700ms ease-in-out, transform 7500ms ease-out",
            }}
          />
        );
      })}
    </div>
  );
}

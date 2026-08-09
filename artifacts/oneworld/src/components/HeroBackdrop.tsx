/**
 * Static hero background: a single composite of four REAL job photos from the
 * gallery (branded blue truck loaded in Bastrop, blue-blanket-secured load in
 * DFW, blanket-wrapped furniture in-home, long-distance trailer in Forney).
 * The old rotating slideshow (which included AI-generated images) was removed
 * on purpose — one optimized ~130KB webp, no timers, no extra downloads.
 */
export default function HeroBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <img
        src="/hero-collage-real-moves.webp"
        alt=""
        width={1920}
        height={1080}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}

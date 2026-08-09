/**
 * Static hero background: owner-supplied brand image (Austin capitol + Dallas
 * skyline + crew), cleaned up (third-party "TX MOVERS" marks and garbled AI
 * text inpainted out) and upscaled to 2560px. Single optimized webp — no
 * slideshow, timers, or extra downloads.
 */
export default function HeroBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <img
        src="/hero-dfw-team-v2.webp"
        alt=""
        width={2560}
        height={1086}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}

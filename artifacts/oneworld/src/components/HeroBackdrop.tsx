/**
 * Static hero background: owner-supplied fleet and building photo.
 * Optimized WebP, with the original image content preserved.
 */
export default function HeroBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <img
        src="/hero-fleet-building.webp"
        alt=""
        width={1066}
        height={852}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
      />
    </div>
  );
}

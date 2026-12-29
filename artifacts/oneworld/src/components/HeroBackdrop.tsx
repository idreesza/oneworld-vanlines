/**
 * Hero photo: owner-supplied picture of the three company trucks.
 * Shown as its own band so all three trucks stay visible on phones and desktop.
 */
export default function HeroBackdrop() {
  return (
    <div className="relative">
      <img
        src="/hero-three-trucks.webp"
        alt="Three black One World Van Lines moving trucks parked side by side"
        width={1280}
        height={719}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="block w-full h-auto lg:aspect-[1280/500] lg:object-cover lg:object-[50%_55%]"
      />
      {/* Soft edges into the navy above and below */}
      <div className="absolute inset-x-0 top-0 h-10 lg:h-24 bg-gradient-to-b from-[#0B1530] to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 h-10 lg:h-32 bg-gradient-to-t from-[#0B1530] to-transparent" aria-hidden="true" />
    </div>
  );
}

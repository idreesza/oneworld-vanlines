/**
 * Hero background: owner-supplied picture of the three company trucks.
 * It fills the space between the hero writing and the quote form and fades
 * up behind the writing, so the trucks sit just above the form on any screen.
 */
export default function HeroBackdrop() {
  return (
    <div className="relative flex-1 min-h-[19vw] lg:min-h-[2rem]">
      <img
        src="/hero-three-trucks.webp"
        alt="Three black One World Van Lines moving trucks parked side by side"
        width={1280}
        height={719}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className="absolute left-0 bottom-0 w-full max-w-none h-auto translate-y-[37.4%] pointer-events-none [mask-image:linear-gradient(to_bottom,transparent_0%,black_34%,black_72%,transparent_100%)]"
      />
    </div>
  );
}

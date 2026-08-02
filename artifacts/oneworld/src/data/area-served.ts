// Structured schema.org areaServed entities.
//
// AREA_SERVED_CITIES is derived from CITY_NAMES in blog-crosslinks.ts, which is
// kept in lockstep with the real /locations/* routes by the build-time
// validation in scripts/prerender.mjs — so the org-level areaServed always
// covers exactly the cities we actually have location pages for.
import { CITY_NAMES } from "./blog-crosslinks";

export type CityEntity = { "@type": "City"; name: string };

export const cityEntity = (name: string): CityEntity => ({
  "@type": "City",
  name: `${name}, TX`,
});

/** All cities with a live /locations/:slug page, as structured City entities. */
export const AREA_SERVED_CITIES: CityEntity[] = Object.values(CITY_NAMES)
  .sort((a, b) => a.localeCompare(b))
  .map(cityEntity);

/** Compact metro-level list for per-Service schema (keeps JSON-LD small). */
export const AREA_SERVED_METROS: CityEntity[] = [
  cityEntity("Dallas"),
  cityEntity("Fort Worth"),
  cityEntity("Austin"),
  cityEntity("Houston"),
];

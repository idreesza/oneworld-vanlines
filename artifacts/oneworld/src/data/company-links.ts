// Verified public profiles for schema.org sameAs (owner-confirmed 2026-08-02).
// Rules:
//  - Only real, owner-verified profiles.
//  - BBB deliberately EXCLUDED until its unresolved alert + mismatched Austin
//    address are fixed on BBB's end (owner decision — do not re-add).
//  - No third-party aggregator listings (previous greatguysmove.com link
//    pointed to a mismatched Addison listing and was removed).
export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61576829608339";

export const SAME_AS = [
  "https://share.google/N94fBS3S4BYd6KgBH",
  "https://www.yelp.com/biz/one-world-van-lines-carrollton",
  FACEBOOK_URL,
];

// HQ geocoordinates for 2305 Belt Line Rd Ste 120B, Carrollton, TX 75006
// (geocoded via OpenStreetMap Nominatim, 2026-08-02).
export const HQ_GEO = {
  "@type": "GeoCoordinates" as const,
  latitude: 32.95493,
  longitude: -96.87676,
};

// Real hours (owner-confirmed 2026-08-09): Monday–Saturday, 7:00 AM – 9:00 PM CT. Closed Sunday.
export const OPENING_HOURS_SPEC = [
  {
    "@type": "OpeningHoursSpecification" as const,
    dayOfWeek: [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ],
    opens: "07:00",
    closes: "21:00",
  },
];

// Real existing photo (hero slide #1: company truck in Dallas) for schema "image".
export const COMPANY_IMAGE =
  "https://oneworldvanlines.net/gallery-images/one-world-van-lines-moving-truck-dallas-tx.webp";

// Real address links (owner-confirmed). Keyless embed — no API key required.
export const HQ_ADDRESS = "2305 Belt Line Rd Ste 120B, Carrollton, TX 75006";
export const MAPS_EMBED_URL =
  "https://www.google.com/maps?q=" + encodeURIComponent(HQ_ADDRESS) + "&output=embed";
export const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(HQ_ADDRESS);

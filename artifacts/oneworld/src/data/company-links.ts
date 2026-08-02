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

// HQ geocoordinates for 2305 Belt Line Rd #120B, Carrollton, TX 75006
// (geocoded via OpenStreetMap Nominatim, 2026-08-02).
export const HQ_GEO = {
  "@type": "GeoCoordinates" as const,
  latitude: 32.95493,
  longitude: -96.87676,
};

// Real hours (owner-confirmed 2026-08-02): Monday–Sunday, 7:00 AM – 8:00 PM CT.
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
      "Sunday",
    ],
    opens: "07:00",
    closes: "20:00",
  },
];

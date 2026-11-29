#!/usr/bin/env node
// Refresh scripts/review-data.json from the Google Places API.
//
// Runs automatically at the start of every build (see package.json "build"),
// so each Republish picks up the current rating/count — the schema is never a
// stale hardcoded value as long as GOOGLE_PLACES_API_KEY is set.
//
// Behavior:
//   - GOOGLE_PLACES_API_KEY set   -> fetch live rating/userRatingCount, rewrite JSON.
//   - key missing, fetch fails, or anything else goes wrong -> WARN and keep the
//     committed values. This script ALWAYS exits 0 so it can never break a build.
//
// The Place is resolved once by text query and then pinned via placeId in the
// JSON to avoid matching a different business later.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, "review-data.json");
const QUERY = "One World Van Lines, 2305 Belt Line Rd Ste 120B, Carrollton, TX 75006";

// Safety net: any unexpected error (including an unhandled rejection) is
// reported as a warning and the process still exits 0.
process.on("uncaughtException", (err) => {
  console.warn(`sync-reviews: skipped (${err?.message ?? err}) — keeping committed values.`);
  process.exit(0);
});
process.on("unhandledRejection", (err) => {
  console.warn(`sync-reviews: skipped (${err?.message ?? err}) — keeping committed values.`);
  process.exit(0);
});

const key = (process.env.GOOGLE_PLACES_API_KEY ?? "").trim();

if (!key) {
  let summary = "";
  try {
    const d = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
    summary = ` (google: ${d.platforms?.google?.rating}★ × ${d.platforms?.google?.reviewCount}, fetched ${d.fetchedAt})`;
  } catch {}
  console.warn(`sync-reviews: GOOGLE_PLACES_API_KEY not set — using committed values${summary}.`);
  process.exit(0);
}

try {
  const data = JSON.parse(fs.readFileSync(DATA_PATH, "utf-8"));
  let placeId = data.platforms.google.placeId;
  if (!placeId) {
    const search = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.id,places.displayName",
      },
      body: JSON.stringify({ textQuery: QUERY }),
      signal: AbortSignal.timeout(15000),
    });
    if (!search.ok) throw new Error(`searchText HTTP ${search.status}: ${await search.text()}`);
    const found = (await search.json()).places?.[0];
    if (!found) throw new Error("no place found for query");
    placeId = found.id;
    console.log(`sync-reviews: resolved place "${found.displayName?.text}" -> ${placeId}`);
  }

  const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
    headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount" },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`place details HTTP ${res.status}: ${await res.text()}`);
  const place = await res.json();
  if (typeof place.rating !== "number" || typeof place.userRatingCount !== "number") {
    throw new Error(`unexpected response: ${JSON.stringify(place)}`);
  }

  data.platforms.google.rating = place.rating;
  data.platforms.google.reviewCount = place.userRatingCount;
  data.platforms.google.placeId = placeId;
  data.fetchedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2) + "\n");
  console.log(`sync-reviews: updated google to ${place.rating}★ × ${place.userRatingCount} reviews.`);
} catch (err) {
  console.warn(`sync-reviews: fetch failed (${err?.message ?? err}) — keeping committed values.`);
}
process.exit(0);

// Google review data for VISIBLE badges only. Source of truth:
// scripts/review-data.json, refreshed by scripts/sync-reviews.mjs on build.
//
// Do NOT emit this as schema.org AggregateRating on the company's own pages:
// Google's review-snippet guidelines forbid ratings aggregated from other
// sites (these come from Google Business Profile) and self-serving
// LocalBusiness/Organization reviews never get stars. Removed 2026-12-10.
import reviewData from "../../scripts/review-data.json";

export const GOOGLE_REVIEWS_URL = reviewData.platforms.google.url;

/** Live Google rating/count for visible badges (same synced source as the schema). */
export const GOOGLE_REVIEWS = {
  rating: reviewData.platforms.google.rating,
  count: reviewData.platforms.google.reviewCount,
};

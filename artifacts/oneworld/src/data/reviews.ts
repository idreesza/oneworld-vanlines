// AggregateRating schema data. Source of truth: scripts/review-data.json,
// refreshed by scripts/sync-reviews.mjs on every build (live Places API fetch
// when GOOGLE_PLACES_API_KEY is set, committed values otherwise).
//
// Platforms with zero reviews are excluded from the aggregate — a 0-review
// platform must not drag the calculation (owner decision, audit item #5).
import reviewData from "../../scripts/review-data.json";

type Platform = { rating: number | null; reviewCount: number; url?: string | null };

const platforms: Platform[] = Object.values(reviewData.platforms as Record<string, Platform>);
const counted = platforms.filter((p) => p.reviewCount > 0 && typeof p.rating === "number");

const totalReviews = counted.reduce((s, p) => s + p.reviewCount, 0);
const weighted = counted.reduce((s, p) => s + (p.rating as number) * p.reviewCount, 0);

/** schema.org AggregateRating fragment, or null when there are no reviews anywhere. */
export const AGGREGATE_RATING =
  totalReviews > 0
    ? {
        "@type": "AggregateRating" as const,
        ratingValue: Number((weighted / totalReviews).toFixed(1)),
        reviewCount: totalReviews,
        bestRating: 5,
        worstRating: 1,
      }
    : null;

export const GOOGLE_REVIEWS_URL = reviewData.platforms.google.url;

/** Live Google rating/count for visible badges (same synced source as the schema). */
export const GOOGLE_REVIEWS = {
  rating: reviewData.platforms.google.rating,
  count: reviewData.platforms.google.reviewCount,
};

import BUSINESS from "../data/business";

// The clinic's Google reviews, copied from its Google Business listing into
// src/data/business.js (testimonials). No Google API key is needed; the
// section links to Google for "Read all reviews" and "Leave a review".
const REVIEWS = {
  rating: BUSINESS.google.rating,
  userRatingCount: null,
  reviews: BUSINESS.testimonials,
  live: false,
};

// Returns { rating, userRatingCount, reviews, live }.
export default function useGoogleReviews() {
  return REVIEWS;
}

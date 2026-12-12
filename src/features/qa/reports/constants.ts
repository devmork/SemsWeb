import type { EvaluationKind } from "./types";

/**
 * UI labels for the backend's evaluation kinds. Also used as the values of the
 * Track Evaluation type filter, which maps them back at the service boundary.
 */
export const EVALUATION_TYPE_LABELS: Record<EvaluationKind, string> = {
  teacher: "Subject Teacher",
  facility: "Facility",
};

/** Rating remark bands on the 1–5 scale. */
export type RatingRemarks = "Excellent" | "Good" | "Fair" | "Poor" | "Very Poor";

/**
 * Remark band for an average rating, aligned with the server's Rating band
 * thresholds: Excellent ≥4.50 · Good ≥4.00 · Fair ≥3.00 · Poor ≥2.00 ·
 * Very Poor below. Null ratings have no remark.
 */
export function remarksForRating(rating: number | null): RatingRemarks | null {
  if (rating === null) return null;
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4) return "Good";
  if (rating >= 3) return "Fair";
  if (rating >= 2) return "Poor";
  return "Very Poor";
}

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
 * Remark band for an average rating:
 * Excellent 4.21–5.00 · Good 3.41–4.20 · Fair 2.61–3.40 ·
 * Poor 1.81–2.60 · Very Poor 1.00–1.80. Null ratings have no remark.
 */
export function remarksForRating(rating: number | null): RatingRemarks | null {
  if (rating === null) return null;
  if (rating >= 4.21) return "Excellent";
  if (rating >= 3.41) return "Good";
  if (rating >= 2.61) return "Fair";
  if (rating >= 1.81) return "Poor";
  return "Very Poor";
}

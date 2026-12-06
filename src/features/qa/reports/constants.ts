import type { EvaluationKind } from "./types";

/**
 * UI labels for the backend's evaluation kinds. Also used as the values of the
 * Track Evaluation type filter, which maps them back at the service boundary.
 */
export const EVALUATION_TYPE_LABELS: Record<EvaluationKind, string> = {
  teacher: "Student Evaluation",
  facility: "Faculty Evaluation",
};

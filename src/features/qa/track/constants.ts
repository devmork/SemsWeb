import { EVALUATION_TYPE_LABELS, type EvaluationKind } from "@/features/qa/reports";
import { GRADE_LEVEL_OPTIONS } from "@/features/qa/sessions";
import { SEMESTERS, semesterLabel } from "@/shared/lib/semester";

/** Sentinel for an unset filter axis; the service omits it from the query. */
export const ALL = "all";

/** Card shell shared by the student evaluation detail panels. */
export const CARD_CLASS =
  "min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm";

/** A select option; the tracking filters store the label as the filter value. */
export interface FilterOption {
  value: string;
  label: string;
}

/**
 * Semester options derived from the shared two-semester vocabulary so the
 * select cannot drift from the rest of the app. The filter stores the label
 * and the service maps it back to the stored term number.
 */
export const SEMESTER_OPTIONS: FilterOption[] = SEMESTERS.map(({ value }) => {
  const label = semesterLabel(value);
  return { value: label, label };
});

/** Semester option label -> stored term number. */
export const SEMESTER_VALUES: Record<string, number> = Object.fromEntries(
  SEMESTERS.map(({ value }) => [semesterLabel(value), value]),
);

/**
 * Year-level options backed by the sessions grade scale (Nursery, Kinder,
 * Grade 1–12) so the values match session creation and the student roster.
 * Labels double as the filter values; YEAR_LEVEL_VALUES maps them back.
 */
export const YEAR_LEVEL_OPTIONS: FilterOption[] = GRADE_LEVEL_OPTIONS.map(
  ({ label }) => ({ value: label, label }),
);

/** Year-level option label -> enrollment year level (grade scale). */
export const YEAR_LEVEL_VALUES: Record<string, number> = Object.fromEntries(
  GRADE_LEVEL_OPTIONS.map(({ label, value }) => [label, value]),
);

/** Education-stage filter — backed by the same enrollment year level. */
export const EDUCATION_STAGE_OPTIONS: FilterOption[] = YEAR_LEVEL_OPTIONS;

/** Education-stage option label -> enrollment year level. */
export const EDUCATION_STAGE_VALUES: Record<string, number> = YEAR_LEVEL_VALUES;

const EVALUATION_KINDS: EvaluationKind[] = ["teacher", "facility"];

export const EVALUATION_TYPE_OPTIONS: FilterOption[] = EVALUATION_KINDS.map((kind) => ({
  value: EVALUATION_TYPE_LABELS[kind],
  label: EVALUATION_TYPE_LABELS[kind],
}));

/** Evaluation-type option label -> the backend's evaluation kind. */
export const EVALUATION_TYPE_VALUES: Record<string, EvaluationKind> = Object.fromEntries(
  EVALUATION_KINDS.map((kind) => [EVALUATION_TYPE_LABELS[kind], kind]),
);

export const STATUS_OPTIONS: FilterOption[] = [
  { value: ALL, label: "All Status" },
  { value: "done", label: "Done" },
  { value: "pending", label: "Pending" },
];

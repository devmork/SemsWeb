/** Whether the student has submitted for the active evaluation. */
export type EvaluationStatus = "evaluated" | "not-evaluated";

/** `"all"` keeps every status; the other two narrow the list. */
export type EvaluationStatusFilter = "all" | EvaluationStatus;

/** A `<option>`-shaped entry — value drives state, label drives display. */
export interface FilterOption {
  value: string;
  label: string;
}

/** One student's row on the Evaluation Results table. */
export interface EvaluationResultRow {
  studentId: string;
  studentName: string;
  schoolYear: string;
  term: string;
  educationalStage: string;
  programCode: string;
  evaluationType: string;
  specificEvaluation: string;
  status: EvaluationStatus;
  /** ISO timestamp of the submission, or `null` when never submitted. */
  submittedAt: string | null;
}

export interface EvaluationResultFilters {
  schoolYear: string;
  term: string;
  educationalStage: string;
  programCode: string;
  evaluationType: string;
  specificEvaluation: string;
  status: EvaluationStatusFilter;
  search: string;
}

export interface EvaluationResultPage {
  /** Rows matching the current filters. */
  rows: EvaluationResultRow[];
  /** Records available before filtering — the "of N" denominator. */
  total: number;
}

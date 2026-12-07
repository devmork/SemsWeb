/** Evaluation kind a row's session runs — the backend's "teacher"/"facility". */
export type EvaluationKind = "teacher" | "facility";

/**
 * Tracking status vocabulary (see GLOSSARY.md): pending (not submitted yet)
 * or done (submitted). Derived by the API — the client never computes it.
 */
export type EvaluationStatus = "pending" | "done";

/** One assigned teacher inside a teacher row's payload, with per-teacher status. */
export interface EvaluationTeacherStatus {
  teacherId: number;
  teacherName: string;
  status: EvaluationStatus;
}

export interface EvaluationResultRow {
  id: string;
  studentId: string;
  studentName: string;
  programCode: string;
  stageAndTerm: string;
  status: EvaluationStatus;
  submittedAt: string | null;
  /** Kind of the evaluation session this row tracks. */
  evaluationType: EvaluationKind;
  /** Title of the evaluation form the session runs. */
  formTitle: string;
  /** Assigned teachers with their per-teacher status; teacher rows only. */
  teachers?: EvaluationTeacherStatus[];
}

// --- Evaluation Results (live) ---

/** One result row returned by `GET /api/evaluation-results`. */
export interface EvaluationResultsRow {
  /** Target id — a Teacher id for subject-teacher rows, a Form id otherwise. */
  id: number;
  targetName: string;
  evaluationTypeId: number;
  evaluationTypeName: string;
  /** School year the row is scoped to; empty when not narrowed to one year. */
  schoolYear: string;
  /** Semester the row is scoped to; undefined when not narrowed to one term. */
  semester: number | undefined;
  /** Overall rating, already rounded to 2 decimals by the API. */
  overallRating: number;
  ratingBand: string;
}

/**
 * Filter state for the Evaluation Results page. Values are what the selects show;
 * "all" means the axis is not narrowed. The service maps the numeric axes to
 * query parameters and omits unset ones.
 */
export interface EvaluationResultsFiltersState {
  evaluationTypeId: string; // "all" or an evaluation type id
  schoolYear: string; // "all" or a school year
  semester: string; // "all" or "1" | "2"
}

/** Options returned by `GET /api/evaluation-results/options`. */
export interface EvaluationResultsOptions {
  types: { id: number; name: string }[];
  schoolYears: string[];
  semesters: number[];
}

/**
 * Detail of one target's result, returned by
 * `GET /api/evaluation-results/{targetId}` with `evaluationTypeId` in the query.
 */
export interface EvaluationResultsDetail {
  targetId: number;
  targetName: string;
  evaluationTypeId: number;
  evaluationTypeName: string;
  /** School year the result is scoped to; empty when unscoped. */
  schoolYear: string;
  /** Semester the result is scoped to; undefined when unscoped. */
  semester: number | undefined;
  schoolYears: string[];
  semesters: number[];
  forms: {
    formId: number;
    title: string;
    description: string | null;
  }[];
  overallRating: number;
  ratingBand: string;
  categories: {
    categoryId: number;
    formId: number;
    categoryName: string;
    weight: number;
    averageRating: number;
    questions: {
      questionId: number;
      questionText: string;
      averageRating: number;
    }[];
  }[];
}

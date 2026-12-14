/** Evaluation kind a row's session runs — the backend's "teacher"/"facility". */
export type EvaluationKind = "teacher" | "facility";

/**
 * Tracking status vocabulary (see the shared Sems/GLOSSARY.md): pending (not submitted yet)
 * or done (submitted). Derived by the API — the client never computes it.
 */
export type EvaluationStatus = "pending" | "done";

/** One rating a student gave, inside a tracking row's per-target payload. */
export interface EvaluationAnswerStatus {
  formQuestionId: number;
  rateValue: number;
}

/** One assigned teacher inside a teacher row's payload, with per-teacher status. */
export interface EvaluationTeacherStatus {
  teacherId: number;
  /** Session this teacher was evaluated under (parsed from the row id); lets grouped rows load each form separately. */
  sessionId?: number | undefined;
  teacherName: string;
  status: EvaluationStatus;
  /** Formatted submission time for this teacher, when the API provides one. */
  submittedAt?: string | null | undefined;
  /** Student-written Strength note free text, when the API provides it. */
  strengthNote?: string | null | undefined;
  /** Student-written Recommendation note free text, when the API provides it. */
  recommendationNote?: string | null | undefined;
  /** The student's ratings on this teacher's submission, when done. */
  answers?: EvaluationAnswerStatus[] | undefined;
}

/** One facility inside a facility row's payload, with its evaluation status. */
export interface EvaluationFacilityStatus {
  facilityId?: number | undefined;
  facilityName: string;
  status: EvaluationStatus;
  /** Formatted submission time for this facility, when the API provides one. */
  submittedAt?: string | null | undefined;
  /** Student-written Comment free text, when the API provides it. */
  comment?: string | null | undefined;
  /** The student's ratings on this facility's submission, when done. */
  answers?: EvaluationAnswerStatus[] | undefined;
}
export interface EvaluationResultRow {
  id: string;
  studentId: string;
  studentName: string;
  programCode: string;
  stageAndTerm: string;
  /** Session period this row tracks; seeds the View dialog's filters. */
  schoolYear: string;
  semester: number;
  yearLevel: number | null;
  status: EvaluationStatus;
  submittedAt: string | null;
  /** Kind of the evaluation session this row tracks. */
  evaluationType: EvaluationKind;
  /** Title of the evaluation form the session runs. */
  formTitle: string;
  /** Assigned teachers with their per-teacher status; teacher rows only. */
  teachers?: EvaluationTeacherStatus[];
  /** The facility this row evaluates; facility rows only, when provided. */
  facilityName?: string | null | undefined;
  /** Evaluated facilities with per-facility status; facility rows only. */
  facilities?: EvaluationFacilityStatus[] | undefined;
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
 * Filter state for the Evaluation Results page. Every axis always carries a
 * concrete selection (no "all"); "" means the options have not loaded yet
 * and the page fills in the first option as the default.
 */
export interface EvaluationResultsFiltersState {
  evaluationTypeId: string; // an evaluation type id
  schoolYear: string; // a school year
  semester: string; // "1" | "2"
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
  /** True for a Teacher target (Subject Teacher type); false for a Form target. */
  isTeacher: boolean;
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

/** Stored AI-generated Strengths/Recommendation summary for one target + type + term. */
export interface EvaluationSummary {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string;
  semester: number;
  /** Newline-separated bullets, each line `- text`. Teacher targets only. */
  strengths: string;
  /** Teacher targets only. */
  recommendation: string;
  /** Facility targets only: the single AI summary of all student Comments. */
  comment: string | null;
  model: string;
  generatedByUserId: number;
  generatedAtUtc: string;
  editedByUserId: number | null;
  editedAtUtc: string | null;
  /** Submissions in the term's pool; below five, generation is refused. */
  submissionCount: number;
  /** Student texts in the term's pool; below three refuses generation. */
  textCount: number;
}

/** The QA-editable sections of a summary (teacher: strengths + recommendation; facility: comment). */
export type EvaluationSummarySections = Pick<
  EvaluationSummary,
  "strengths" | "recommendation" | "comment"
>;

/** Target + type + term a summary is keyed by. */
export interface EvaluationSummaryKey {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string;
  semester: number;
}

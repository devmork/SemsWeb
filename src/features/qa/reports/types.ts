/** Evaluation kind a row's session runs — the backend's "teacher"/"facility". */
export type EvaluationKind = "teacher" | "facility";

/**
 * Tracking status vocabulary (see the shared Sems/GLOSSARY.md): pending (not submitted yet)
 * or done (submitted). Derived by the API — the client never computes it.
 */
export type EvaluationStatus = "pending" | "done";

/** One assigned teacher inside a teacher row's payload, with per-teacher status. */
export interface EvaluationTeacherStatus {
  teacherId: number;
  teacherName: string;
  status: EvaluationStatus;
  /** Formatted submission time for this teacher, when the API provides one. */
  submittedAt?: string | null | undefined;
  /** Student-written Strengths free text, when the API provides it. */
  strength?: string | null | undefined;
  /** Student-written Recommendations free text, when the API provides it. */
  recommendation?: string | null | undefined;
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
}
/** One question row inside a report detail's category. */
export interface EvaluationReportQuestion {
  questionId: string;
  questionName: string;
  averageRating: number | null;
  responseCount: number;
}

/** One category of a report detail, with its questions. */
export interface EvaluationReportCategory {
  categoryId: string;
  categoryName: string;
  /** Weight as a percentage (e.g. 40 for 40%). */
  weight: number;
  averageRating: number | null;
  responseCount: number;
  questions: EvaluationReportQuestion[];
}

/** One student's written feedback entry in a report. */
export interface ReportFeedbackEntry {
  text: string;
  submittedAt: string;
}

/** Drill-down payload behind a report row's View action. */
export interface EvaluationReportDetailData {
  evaluationType: EvaluationKind;
  formTitle: string;
  description: string;
  overallRating: number | null;
  responseCount: number;
  schoolYear: string;
  term: number;
  categories: EvaluationReportCategory[];
  /** Student-written Strengths entries (teacher reports). */
  strengths: ReportFeedbackEntry[];
  /** Student-written Recommendations entries (teacher reports). */
  recommendations: ReportFeedbackEntry[];
  /** Student-written Comment entries (facility reports). */
  comments: ReportFeedbackEntry[];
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

/** Stored AI-generated Strengths/Recommendation summary for one target + type + term. */
export interface EvaluationSummary {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string;
  semester: number;
  /** Newline-separated bullets, each line `- text`. */
  strengths: string;
  recommendation: string;
  model: string;
  generatedByUserId: string;
  generatedAtUtc: string;
  editedByUserId: string | null;
  editedAtUtc: string | null;
}

/** Target + type + term a summary is keyed by. */
export interface EvaluationSummaryKey {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string;
  semester: number;
}

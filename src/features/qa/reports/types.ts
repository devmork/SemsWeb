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
  /** Formatted submission time for this teacher, when the API provides one. */
  submittedAt?: string | null | undefined;
}

/** One facility inside a facility row's payload, with its evaluation status. */
export interface EvaluationFacilityStatus {
  facilityId?: number | undefined;
  facilityName: string;
  status: EvaluationStatus;
  /** Formatted submission time for this facility, when the API provides one. */
  submittedAt?: string | null | undefined;
}

/** Period + kind filters shared by the Evaluation Reports endpoints. */
export interface EvaluationReportQuery {
  schoolYear: string;
  term: number;
}

/** One teacher row in the Evaluation Reports (teacher) table. */
export interface TeacherRatingRow {
  teacherId: string;
  teacherName: string;
  rating: number | null;
  responseCount: number;
}

/** One facility row in the Evaluation Reports (facility) table. */
export interface FacilityRatingRow {
  facilityId: string;
  facilityName: string;
  rating: number | null;
  responseCount: number;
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

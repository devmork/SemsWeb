export interface EvaluationTrackingFiltersState {
  evaluationType: string;
  /** Education stage (the enrollment year level); sent as `yearLevel`. */
  educationStage: string;
  programCode: string;
  status: string;
  search: string;
}

/**
 * The server-side subset of the filter state — every axis except the student
 * search, which filters the loaded rows client-side. Values are the labels
 * shown in the selects ("all", or a concrete label); the service maps them to
 * the API's query-parameter values.
 */
export type EvaluationTrackingServerFilters = Pick<
  EvaluationTrackingFiltersState,
  "educationStage" | "programCode" | "evaluationType" | "status"
>;

/** One question of the session's form, as shown in the student detail. */
export interface StudentEvaluationQuestion {
  questionId: number;
  text: string;
}

/** One form category with its questions. */
export interface StudentEvaluationCategory {
  categoryId: number;
  name: string;
  /** Weight as a percentage (e.g. 40 for 40%). */
  weight: number;
  questions: StudentEvaluationQuestion[];
}

/** One teacher/facility this student evaluated, with their answers. */
export interface StudentEvaluationTarget {
  targetId: number;
  name: string;
  subtitle: string;
  status: "done" | "pending";
  submittedAt: string | null;
  /**
   * This student's rating (1–5) per questionId; null = not answered.
   * The tracking API exposes no answers endpoint yet, so adapters leave
   * this empty until one exists.
   */
  answers: Record<number, number | null>;
  /** Student-written Strengths (teacher targets; null when absent). */
  strengthNote: string | null;
  /** Student-written Recommendations (teacher targets; null when absent). */
  recommendationNote: string | null;
  /** Student-written Comment (facility targets; null when absent). */
  comment: string | null;
}

/** View model behind the per-student evaluation detail page. */
export interface StudentEvaluationData {
  studentId: string;
  studentName: string;
  formTitle: string;
  evaluationType: string;
  /** Period the student's tracking row belongs to; the filters start here. */
  schoolYear: string;
  /** Options for the School Year filter. */
  schoolYears: string[];
  /** Term (semester number): 1 or 2. */
  semester: number;
  categories: StudentEvaluationCategory[];
  targets: StudentEvaluationTarget[];
}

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
  /** Title of the form this target was evaluated under (its session's form). */
  formTitle: string;
  subtitle: string;
  status: "done" | "pending";
  submittedAt: string | null;
  /**
   * This student's rating (1–5) per questionId from the tracking payload;
   * questions absent from the map were not answered.
   */
  answers: Record<number, number | null>;
  /** Student-written Strength note (teacher targets; null when absent). */
  strengthNote: string | null;
  /** Student-written Recommendation note (teacher targets; null when absent). */
  recommendationNote: string | null;
  /** Student-written Comment (facility targets; null when absent). */
  comment: string | null;
  /**
   * Categories/questions of this target's own form. Teacher targets all
   * share the session form's categories; each facility target carries the
   * categories of its own facility session's form, since a student can
   * evaluate several facilities running different forms.
   */
  categories: StudentEvaluationCategory[];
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

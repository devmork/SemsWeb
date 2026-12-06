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

export type EvaluationKind = "teacher" | "facility";

export type EvaluationStatus = "pending" | "completed";

/**
 * Mirrors `SemsApi.DTO.StudentEvaluation.GetStudentEvaluationsResponse`
 * (`GET /api/student-evaluations`).
 */
export interface StudentEvaluation {
  id: number;
  type: EvaluationKind;
  title: string;
  targetName?: string;
  targetSubtitle?: string;
  schoolYear: string;
  term: number;
  evaluationTypeId: number | null;
  formId: number | null;
  sessionId: number | null;
  isCompleted: boolean;
  submittedAtUtc: string | null;
  status: EvaluationStatus;

  // Teacher-specific fields
  subjectOfferingId: number | null;
  subjectId: number | null;
  subjectCode?: string;
  subjectDescription?: string;
  teacherId: number | null;
  teacherName?: string;
  teacherEmployeeNumber?: string;
  gradeLevel: number | null;
  section?: string;

  // Facility-specific fields
  facilityId: number | null;
  facilityName?: string;
}

export type StudentEvaluations = StudentEvaluation[];

export interface EvaluationQuestion {
  questionId: number;
  text: string;
}

export interface EvaluationCategory {
  categoryId: number;
  title: string;
  weightPercentage: number | null;
  questions: EvaluationQuestion[];
}

/** Mirrors `SemsApi.DTO.StudentEvaluation.GetStudentEvaluationFormResponse`. */
export interface GetStudentEvaluationFormResponse {
  sessionId: number;
  closesAtUtc: string | null;
  categories: EvaluationCategory[];
}

/** Composed view model for the taking screen (assignment + form content). */
export interface EvaluationDetail {
  id: number;
  type: EvaluationKind;
  title: string;
  targetName: string;
  targetSubtitle: string;
  dueDate: string | null;
  schoolYear: string;
  term: number;
  evaluationTypeId: number | null;
  formId: number | null;
  evaluationSessionId: number | null;
  teacherId: number | null;
  categories: EvaluationCategory[];
}

/** Mirrors `SemsApi.DTO.StudentEvaluation.EvaluationAnswerRequest`. */
export interface EvaluationAnswer {
  questionId: number;
  rateVal: number;
}

/** Mirrors `SemsApi.DTO.StudentEvaluation.SubmitStudentEvaluationRequest`. */
export interface SubmitEvaluationInput {
  answers: EvaluationAnswer[];
  teacherId: number | null;
}

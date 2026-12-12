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
  /** Session deadline shown on the card footer; null when unset. */
  closesAtUtc: string | null;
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

/** Raw wire shape of `SemsApi.DTO.StudentEvaluation.GetStudentEvaluationFormResponse`. */
export interface GetStudentEvaluationFormDto {
  sessionId: number;
  closesAtUtc: string | null;
  /** QA-authored guidance stored on the form ("shown to respondents"). */
  formDescription?: string | null;
  categories: EvaluationCategoryDto[];
}

/** Raw wire shape of `SemsApi.DTO.StudentEvaluation.EvaluationCategoryResponse`. */
export interface EvaluationCategoryDto {
  categoryId: number;
  categoryName: string | null;
  categoryRate: number | null;
  questions: EvaluationQuestionDto[];
}

/** Raw wire shape of `SemsApi.DTO.StudentEvaluation.EvaluationQuestionResponse`. */
export interface EvaluationQuestionDto {
  questionId: number;
  questionName: string | null;
}

/** Mapped form content consumed by the taking screen. */
export interface GetStudentEvaluationFormResponse {
  sessionId: number;
  closesAtUtc: string | null;
  formDescription: string | null;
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
  /** Subject offering for specialist evaluations; null for homeroom/facility. */
  subjectOfferingId: number | null;
  /** Stored form description shown as the rating guidance; null when unset. */
  formDescription: string | null;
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
  /** Required for specialist teacher evaluations; null for homeroom/facility. */
  subjectOfferingId?: number | null;
  /** Required Strength/Recommendation note for teacher evaluations (max 2000). */
  strengthNote?: string | null;
  /** Required Strength/Recommendation note for teacher evaluations (max 2000). */
  recommendationNote?: string | null;
  /** Optional Comment for facility evaluations (max 2000); null when blank. */
  comment?: string | null;
}

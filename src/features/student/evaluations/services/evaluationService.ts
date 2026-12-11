import { api } from "@/shared/api/client";
import type {
  GetStudentEvaluationFormDto,
  GetStudentEvaluationFormResponse,
  StudentEvaluation,
  SubmitEvaluationInput,
} from "../types";

/** Mirrors `SemsApi.DTO.Common.PagedResult<T>`. */
type PagedResult<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

/** Raw DTO from `GET /api/student-evaluations` (camelCase on the wire). */
type StudentEvaluationDto = {
  id: number;
  type: "teacher" | "facility";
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
  closesAtUtc?: string | null;
  subjectOfferingId: number | null;
  subjectId: number | null;
  subjectCode?: string;
  subjectDescription?: string;
  teacherId: number | null;
  teacherName?: string;
  teacherEmployeeNumber?: string;
  gradeLevel: number | null;
  section?: string;
  facilityId: number | null;
  facilityName?: string;
};

function toStudentEvaluation(dto: StudentEvaluationDto): StudentEvaluation {
  return {
    id: dto.id,
    type: dto.type,
    title: dto.title,
    targetName: dto.targetName ?? "",
    targetSubtitle: dto.targetSubtitle ?? "",
    schoolYear: dto.schoolYear,
    term: dto.term,
    evaluationTypeId: dto.evaluationTypeId,
    formId: dto.formId,
    sessionId: dto.sessionId,
    isCompleted: dto.isCompleted,
    submittedAtUtc: dto.submittedAtUtc,
    closesAtUtc: dto.closesAtUtc ?? null,
    status: dto.isCompleted ? "completed" : "pending",
    subjectOfferingId: dto.subjectOfferingId,
    subjectId: dto.subjectId,
    subjectCode: dto.subjectCode ?? "",
    subjectDescription: dto.subjectDescription ?? "",
    teacherId: dto.teacherId,
    teacherName: dto.teacherName ?? "",
    teacherEmployeeNumber: dto.teacherEmployeeNumber ?? "",
    gradeLevel: dto.gradeLevel,
    section: dto.section ?? "",
    facilityId: dto.facilityId,
    facilityName: dto.facilityName ?? "",
  };
}

export const evaluationService = {
  /** `GET /api/student-evaluations` — all evaluations for the current student. */
  async getStudentEvaluations(): Promise<StudentEvaluation[]> {
    const { data } = await api.get<PagedResult<StudentEvaluationDto>>(
      "/api/student-evaluations",
      { params: { page: 1, pageSize: 100 } },
    );
    return (data.data ?? []).map(toStudentEvaluation);
  },

  /** `GET /api/student-evaluations/{sessionId}/form` — form content for a session. */
  async getEvaluationForm(sessionId: number): Promise<GetStudentEvaluationFormResponse> {
    const { data } = await api.get<GetStudentEvaluationFormDto>(
      `/api/student-evaluations/${sessionId}/form`,
    );
    return {
      sessionId: data.sessionId,
      closesAtUtc: data.closesAtUtc,
      formDescription: data.formDescription ?? null,
      categories: (data.categories ?? []).map((category) => ({
        categoryId: category.categoryId,
        title: category.categoryName ?? `Category ${category.categoryId}`,
        weightPercentage: category.categoryRate,
        questions: (category.questions ?? []).map((question) => ({
          questionId: question.questionId,
          text: question.questionName ?? "",
        })),
      })),
    };
  },

  /** `POST /api/student-evaluations/{sessionId}/submit` — submit evaluation answers. */
  async submitEvaluation(
    sessionId: number,
    input: SubmitEvaluationInput,
  ): Promise<void> {
    await api.post(`/api/student-evaluations/${sessionId}/submit`, input);
  },
};

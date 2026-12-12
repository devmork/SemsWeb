import { isAxiosError } from "axios";
import { api } from "@/shared/api/client";
import type {
  EvaluationResultsDetail,
  EvaluationResultsFiltersState,
  EvaluationResultsOptions,
  EvaluationResultsRow,
  EvaluationSummary,
  EvaluationSummaryKey,
  EvaluationSummarySections,
} from "../types";

function summaryUrl(key: EvaluationSummaryKey) {
  return `/api/evaluation-results/${key.targetId}/${key.evaluationTypeId}/summary`;
}

function summaryParams(key: EvaluationSummaryKey) {
  return { schoolYear: key.schoolYear, semester: key.semester };
}

/** Raw row DTO from `GET /api/evaluation-results` (camelCase on the wire). */
type RowDto = {
  targetId: number;
  targetName: string;
  evaluationTypeId: number;
  evaluationTypeName: string;
  schoolYear: string;
  semester: number | null;
  overallRating: number;
  ratingBand: string;
};

/** Raw options DTO from `GET /api/evaluation-results/options`. */
type OptionsDto = {
  types: { id: number; name: string }[];
  schoolYears: string[];
  semesters: number[];
};

/** Raw detail DTO from `GET /api/evaluation-results/{targetId}/{evaluationTypeId}` (camelCase on the wire). */
type DetailDto = {
  targetId: number;
  targetName: string;
  isTeacher: boolean;
  evaluationTypeId: number;
  evaluationTypeName: string;
  schoolYear: string;
  semester: number | null;
  schoolYears: string[];
  semesters: number[];
  forms: { formId: number; title: string; description: string | null }[];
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
};

/** Maps the UI's "all"-sentinel filter values to query parameters; unset axes are omitted. */
function toQueryParams(filters: EvaluationResultsFiltersState): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  if (filters.evaluationTypeId !== "all") {
    params.evaluationTypeId = Number(filters.evaluationTypeId);
  }
  if (filters.schoolYear !== "all") {
    params.schoolYear = filters.schoolYear;
  }
  if (filters.semester !== "all") {
    params.semester = Number(filters.semester);
  }
  return params;
}

function mapRow(dto: RowDto): EvaluationResultsRow {
  return {
    id: dto.targetId,
    targetName: dto.targetName,
    evaluationTypeId: dto.evaluationTypeId,
    evaluationTypeName: dto.evaluationTypeName,
    schoolYear: dto.schoolYear,
    semester: dto.semester ?? undefined,
    overallRating: dto.overallRating,
    ratingBand: dto.ratingBand,
  };
}

function mapDetail(dto: DetailDto): EvaluationResultsDetail {
  return {
    targetId: dto.targetId,
    targetName: dto.targetName,
    isTeacher: dto.isTeacher,
    evaluationTypeId: dto.evaluationTypeId,
    evaluationTypeName: dto.evaluationTypeName,
    schoolYear: dto.schoolYear,
    semester: dto.semester ?? undefined,
    schoolYears: dto.schoolYears,
    semesters: dto.semesters,
    forms: dto.forms.map((form) => ({
      formId: form.formId,
      title: form.title,
      description: form.description,
    })),
    overallRating: dto.overallRating,
    ratingBand: dto.ratingBand,
    categories: dto.categories.map((category) => ({
      categoryId: category.categoryId,
      formId: category.formId,
      categoryName: category.categoryName,
      weight: category.weight,
      averageRating: category.averageRating,
      questions: category.questions.map((question) => ({
        questionId: question.questionId,
        questionText: question.questionText,
        averageRating: question.averageRating,
      })),
    })),
  };
}

export const evaluationResultsService = {
  /**
   * `GET /api/evaluation-results` — one result row per target within the selected
   * school year and term, optionally narrowed by evaluation type, school year
   * and semester. No pagination; rows are ordered by target name ascending.
   */
  async getRows(
    filters: EvaluationResultsFiltersState,
  ): Promise<EvaluationResultsRow[]> {
    const { data } = await api.get<RowDto[]>("/api/evaluation-results", {
      params: toQueryParams(filters),
    });
    return (data ?? []).map(mapRow);
  },

  /** `GET /api/evaluation-results/options` — real types, school years and semesters. */
  async getOptions(): Promise<EvaluationResultsOptions> {
    const { data } = await api.get<OptionsDto>("/api/evaluation-results/options");
    return {
      types: data.types ?? [],
      schoolYears: data.schoolYears ?? [],
      semesters: data.semesters ?? [],
    };
  },

  /**
   * `GET /api/evaluation-results/{targetId}/{evaluationTypeId}` — detail of
   * one target's result, scoped to the optional school year and semester:
   * included forms, overall rating with band, and the category/question
   * breakdown.
   */
  async getDetail(
    targetId: number,
    evaluationTypeId: number,
    schoolYear?: string,
    semester?: number,
  ): Promise<EvaluationResultsDetail> {
    const params: Record<string, string | number> = {};
    if (schoolYear !== undefined) params.schoolYear = schoolYear;
    if (semester !== undefined) params.semester = semester;
    const { data } = await api.get<DetailDto>(
      `/api/evaluation-results/${targetId}/${evaluationTypeId}`,
      { params },
    );
    return mapDetail(data);
  },

  /** `GET .../summary` — stored summary with term counts; empty sections when none has been generated yet. */
  async getSummary(key: EvaluationSummaryKey): Promise<EvaluationSummary | null> {
    try {
      const { data } = await api.get<EvaluationSummary>(summaryUrl(key), {
        params: summaryParams(key),
      });
      return data;
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 404) return null;
      throw error;
    }
  },

  /** `POST .../summary` — generates or regenerates (replaces) the summary. */
  async generateSummary(key: EvaluationSummaryKey): Promise<EvaluationSummary> {
    const { data } = await api.post<EvaluationSummary>(summaryUrl(key), null, {
      params: summaryParams(key),
    });
    return data;
  },

  /** `PUT .../summary` — saves QA edits to both sections. */
  async saveSummary(
    key: EvaluationSummaryKey,
    body: EvaluationSummarySections,
  ): Promise<EvaluationSummary> {
    const { data } = await api.put<EvaluationSummary>(summaryUrl(key), body, {
      params: summaryParams(key),
    });
    return data;
  },
};

/**
 * Human-readable reason from a summary API error. GlobalExceptionHandler puts the reason
 * (e.g. the submission threshold / no-texts refusals) in ProblemDetails `title`; request
 * validation failures come as ValidationProblemDetails with messages in `errors`.
 */
export function summaryErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    if (error.response?.status === 429) {
      return "Too many generation requests. Wait a few minutes and try again.";
    }
    const data = error.response?.data as
      | { title?: string; errors?: Record<string, string[]> }
      | undefined;
    const firstError = data?.errors && Object.values(data.errors).flat()[0];
    if (firstError) return firstError;
    if (data?.title) return data.title;
  }
  return "Something went wrong. Try again.";
}

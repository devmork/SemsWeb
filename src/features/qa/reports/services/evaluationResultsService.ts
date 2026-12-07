import { api } from "@/shared/api/client";
import type {
  EvaluationResultsDetail,
  EvaluationResultsFiltersState,
  EvaluationResultsOptions,
  EvaluationResultsRow,
} from "../types";

/** Raw row DTO from `GET /api/evaluation-results` (camelCase on the wire). */
type RowDto = {
  targetId: number;
  targetName: string;
  evaluationTypeId: number;
  evaluationTypeName: string;
  overallRating: number;
  ratingBand: string;
};

/** Raw options DTO from `GET /api/evaluation-results/options`. */
type OptionsDto = {
  types: { id: number; name: string }[];
  schoolYears: string[];
  semesters: number[];
};

/** Raw detail DTO from `GET /api/evaluation-results/{targetId}` (camelCase on the wire). */
type DetailDto = {
  targetId: number;
  targetName: string;
  evaluationTypeId: number;
  evaluationTypeName: string;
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
    overallRating: dto.overallRating,
    ratingBand: dto.ratingBand,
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
   * `GET /api/evaluation-results/{targetId}` — detail of one target's result:
   * included forms, overall rating with band, and the category/question breakdown.
   */
  async getDetail(
    targetId: number,
    evaluationTypeId: number,
  ): Promise<EvaluationResultsDetail> {
    const { data } = await api.get<DetailDto>(
      `/api/evaluation-results/${targetId}`,
      { params: { evaluationTypeId } },
    );
    return data as EvaluationResultsDetail;
  },
};

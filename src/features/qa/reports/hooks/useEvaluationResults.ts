import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { evaluationResultsService } from "../services/evaluationResultsService";
import type {
  EvaluationResultsFiltersState,
  EvaluationResultsOptions,
  EvaluationResultsRow,
  EvaluationSummary,
  EvaluationSummaryKey,
  EvaluationSummarySections,
} from "../types";

export const evaluationResultsKeys = {
  all: ["qa", "evaluation-results"] as const,
  rows: (filters: EvaluationResultsFiltersState) =>
    [...evaluationResultsKeys.all, "rows", filters] as const,
  options: () => [...evaluationResultsKeys.all, "options"] as const,
  detail: (
    targetId: number,
    evaluationTypeId: number,
    schoolYear?: string,
    semester?: number,
  ) =>
    [
      ...evaluationResultsKeys.all,
      "detail",
      targetId,
      evaluationTypeId,
      schoolYear,
      semester,
    ] as const,
  summary: (key: EvaluationSummaryKey) =>
    [...evaluationResultsKeys.all, "summary", key] as const,
};

/** Results rows for the server-side filters; every axis is server-side. */
export function useEvaluationResultsRows(filters: EvaluationResultsFiltersState) {
  return useQuery({
    queryKey: evaluationResultsKeys.rows(filters),
    queryFn: () => evaluationResultsService.getRows(filters),
    // No "all" filter: rows only load once every axis has a concrete value
    // (defaults are filled in when the options arrive).
    enabled:
      filters.evaluationTypeId !== "" &&
      filters.schoolYear !== "" &&
      filters.semester !== "",
  });
}

/** Real filter options (types, school years, semesters) behind the page's selects. */
export function useEvaluationResultsOptions() {
  return useQuery({
    queryKey: evaluationResultsKeys.options(),
    queryFn: () => evaluationResultsService.getOptions(),
    staleTime: 5 * 60 * 1000,
  });
}

/** Detail of one target's result. Only fires when both ids are present. */
export function useEvaluationResultsDetail(
  targetId: number,
  evaluationTypeId: number,
  schoolYear?: string,
  semester?: number,
) {
  return useQuery({
    queryKey: evaluationResultsKeys.detail(
      targetId,
      evaluationTypeId,
      schoolYear,
      semester,
    ),
    queryFn: () =>
      evaluationResultsService.getDetail(targetId, evaluationTypeId, schoolYear, semester),
    enabled: targetId > 0 && evaluationTypeId > 0,
  });
}

/** Stored AI summary for the term; `null` when none has been generated yet. */
export function useEvaluationSummary(key: EvaluationSummaryKey) {
  return useQuery({
    queryKey: evaluationResultsKeys.summary(key),
    queryFn: () => evaluationResultsService.getSummary(key),
  });
}

/** Generate or regenerate; the stored summary stays cached on failure. */
export function useGenerateEvaluationSummary(key: EvaluationSummaryKey) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => evaluationResultsService.generateSummary(key),
    onSuccess: (data) => queryClient.setQueryData(evaluationResultsKeys.summary(key), data),
  });
}

/**
 * Fetches the stored summary for export through the panel's query cache
 * (saved edits included); `null` when none has been generated yet.
 */
export async function fetchEvaluationSummaryForExport(
  queryClient: QueryClient,
  key: EvaluationSummaryKey,
): Promise<EvaluationSummary | null> {
  const data = await queryClient.fetchQuery({
    queryKey: evaluationResultsKeys.summary(key),
    queryFn: () => evaluationResultsService.getSummary(key),
  });
  // Facility summaries carry only `comment` (strengths/recommendation empty).
  return data && (data.strengths || data.recommendation || data.comment) ? data : null;
}

/** Save QA edits to both sections. */
export function useSaveEvaluationSummary(key: EvaluationSummaryKey) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: EvaluationSummarySections) =>
      evaluationResultsService.saveSummary(key, body),
    onSuccess: (data) => queryClient.setQueryData(evaluationResultsKeys.summary(key), data),
  });
}

export type {
  EvaluationResultsFiltersState,
  EvaluationResultsOptions,
  EvaluationResultsRow,
};

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { resultsService } from "../services/resultsService";
import type { EvaluationResultFilters } from "../types";

export const resultKeys = {
  all: ["qa-evaluation-results"] as const,
  list: (filters: EvaluationResultFilters) =>
    [...resultKeys.all, "list", filters] as const,
};

/** Filter changes only swap the rows, so the previous page stays visible. */
export function useEvaluationResults(filters: EvaluationResultFilters) {
  return useQuery({
    queryKey: resultKeys.list(filters),
    queryFn: () => resultsService.getEvaluationResults(filters),
    placeholderData: keepPreviousData,
  });
}

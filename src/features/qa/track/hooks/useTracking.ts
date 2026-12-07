import { useQuery } from "@tanstack/react-query";
import { trackingService } from "../services/trackingService";
import type {
  EvaluationTrackingFiltersState,
  EvaluationTrackingServerFilters,
} from "../types";

export const trackingKeys = {
  all: ["qa", "tracking"] as const,
  rows: (filters: EvaluationTrackingServerFilters) =>
    [...trackingKeys.all, "rows", filters] as const,
  options: () => [...trackingKeys.all, "options"] as const,
};

/** The request only depends on the server-side axes, never on the search text. */
function toServerFilters(
  filters: EvaluationTrackingFiltersState,
): EvaluationTrackingServerFilters {
  return {
    schoolYear: filters.schoolYear,
    semester: filters.semester,
    yearLevel: filters.yearLevel,
    programCode: filters.programCode,
    evaluationType: filters.evaluationType,
    status: filters.status,
  };
}

/** Tracking rows for the server-side filters; the student search stays client-side. */
export function useTrackingRows(filters: EvaluationTrackingFiltersState) {
  const serverFilters = toServerFilters(filters);
  return useQuery({
    queryKey: trackingKeys.rows(serverFilters),
    queryFn: () => trackingService.getTrackingRows(serverFilters),
  });
}

/** Real filter options (school years, programs) behind the page's selects. */
export function useTrackingOptions() {
  return useQuery({
    queryKey: trackingKeys.options(),
    queryFn: () => trackingService.getTrackingOptions(),
    staleTime: 5 * 60 * 1000,
  });
}

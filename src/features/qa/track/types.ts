export interface EvaluationTrackingFiltersState {
  schoolYear: string;
  semester: string;
  yearLevel: string;
  programCode: string;
  evaluationType: string;
  status: string;
  search: string;
}

/**
 * The server-side subset of the filter state — every axis except the student
 * search, which filters the loaded rows client-side. Values are the labels
 * shown in the selects ("all", or a concrete label); the service maps them to
 * the API's query-parameter values.
 */
export type EvaluationTrackingServerFilters = Omit<
  EvaluationTrackingFiltersState,
  "search"
>;

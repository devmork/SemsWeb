import type { EvaluationResultFilters, FilterOption } from "./types";

/** Plain option lists where the value is its own label. */
export const toOptions = (values: string[]): FilterOption[] =>
  values.map((value) => ({ value, label: value }));

export const SCHOOL_YEARS = ["2026-2027", "2025-2026"];

export const TERMS = ["1ST SEMESTER", "2ND SEMESTER"];

export const EDUCATIONAL_STAGES = ["SHS", "JHS", "ELEMENTARY"];

export const PROGRAM_CODES = [
  "GRADE 11 - St. Anthony de Padua",
  "GRADE 11 - St. Scholastica",
  "GRADE 12 - St. Bernadette",
];

export const EVALUATION_TYPES = ["Teacher", "Facility"];

export const SPECIFIC_EVALUATIONS = ["JHS-SHS Evaluation", "SPED Evaluation"];

export const STATUS_OPTIONS: FilterOption[] = [
  { value: "all", label: "All students" },
  { value: "evaluated", label: "Evaluated" },
  { value: "not-evaluated", label: "Not Evaluated" },
];

export const DEFAULT_FILTERS: EvaluationResultFilters = {
  schoolYear: "2026-2027",
  term: "1ST SEMESTER",
  educationalStage: "SHS",
  programCode: "GRADE 11 - St. Anthony de Padua",
  evaluationType: "Teacher",
  specificEvaluation: "JHS-SHS Evaluation",
  status: "all",
  search: "",
};

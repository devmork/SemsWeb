import type {
  EvaluationResultFilters,
  EvaluationResultPage,
  EvaluationResultRow,
} from "../types";

/**
 * TEMPORARY DATA SOURCE.
 *
 * The student-level results endpoint is not defined in the API contract yet,
 * so this service answers from a local fixture. Keep the exported signature and
 * replace the body with a real `api.get(...)` call when the backend lands —
 * callers (hooks/components) will not change.
 */
const RECORDS: EvaluationResultRow[] = [
  {
    studentId: "2026-01042",
    studentName: "Alvarez, Sofie Mae",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-18T09:42:00",
  },
  {
    studentId: "2026-01043",
    studentName: "Bautista, Marco Luis",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "not-evaluated",
    submittedAt: null,
  },
  {
    studentId: "2026-01044",
    studentName: "Castillo, Andrea Nicole",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-18T10:15:00",
  },
  {
    studentId: "2026-01045",
    studentName: "Dela Cruz, Gabriel Paolo",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-19T13:08:00",
  },
  {
    studentId: "2026-01046",
    studentName: "Evangelista, Hannah Claire",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "not-evaluated",
    submittedAt: null,
  },
  {
    studentId: "2026-01047",
    studentName: "Fernandez, Rafael Miguel",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-19T15:24:00",
  },
  {
    studentId: "2026-01048",
    studentName: "Gonzales, Patricia Anne",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "not-evaluated",
    submittedAt: null,
  },
  {
    studentId: "2026-01049",
    studentName: "Hernandez, Joshua Daniel",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "not-evaluated",
    submittedAt: null,
  },
  {
    studentId: "2026-01050",
    studentName: "Mendoza, Bianca Isabel",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-20T11:37:00",
  },
  {
    studentId: "2026-01051",
    studentName: "Navarro, Christian Jay",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "not-evaluated",
    submittedAt: null,
  },
  // Kept out of the default filter so the table reads "10 of 12 records".
  {
    studentId: "2026-01052",
    studentName: "Reyes, John Michael",
    schoolYear: "2026-2027",
    term: "1ST SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 11 - St. Anthony de Padua",
    evaluationType: "Facility",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-20T14:05:00",
  },
  {
    studentId: "2026-01053",
    studentName: "Santos, Maria Clara",
    schoolYear: "2026-2027",
    term: "2ND SEMESTER",
    educationalStage: "SHS",
    programCode: "GRADE 12 - St. Bernadette",
    evaluationType: "Teacher",
    specificEvaluation: "JHS-SHS Evaluation",
    status: "evaluated",
    submittedAt: "2026-11-21T08:30:00",
  },
];

/** An empty filter value means "any" — the caller hasn't narrowed this axis. */
function matchesFilter(actual: string, wanted: string): boolean {
  return wanted === "" || actual === wanted;
}

function matches(row: EvaluationResultRow, filters: EvaluationResultFilters) {
  if (!matchesFilter(row.schoolYear, filters.schoolYear)) return false;
  if (!matchesFilter(row.term, filters.term)) return false;
  if (!matchesFilter(row.educationalStage, filters.educationalStage))
    return false;
  if (!matchesFilter(row.programCode, filters.programCode)) return false;
  if (!matchesFilter(row.evaluationType, filters.evaluationType)) return false;
  if (!matchesFilter(row.specificEvaluation, filters.specificEvaluation))
    return false;
  if (filters.status !== "all" && row.status !== filters.status) return false;

  const search = filters.search.trim().toLowerCase();
  if (search === "") return true;
  return (
    row.studentId.toLowerCase().includes(search) ||
    row.studentName.toLowerCase().includes(search)
  );
}

export const resultsService = {
  /**
   * `GET /api/evaluation/results` (endpoint TBD) — filtering is applied
   * server-side once the real contract exists.
   */
  async getEvaluationResults(
    filters: EvaluationResultFilters,
  ): Promise<EvaluationResultPage> {
    return {
      rows: RECORDS.filter((row) => matches(row, filters)),
      total: RECORDS.length,
    };
  },
};

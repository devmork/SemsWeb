import { useMemo, useState } from "react";
import { EvaluationResultsTable, type EvaluationResultRow } from "@/features/qa/reports";
import { EvaluationTrackingFilters } from "./EvaluationTrackingFilters";
import type { EvaluationTrackingFiltersState } from "../types";

const ALL = "all";

const EMPTY_FILTERS: EvaluationTrackingFiltersState = {
  schoolYear: ALL,
  semester: ALL,
  yearLevel: ALL,
  programCode: ALL,
  evaluationType: ALL,
  status: ALL,
  search: "",
};

// Demo rows until a backend tracking endpoint is available.
const DEMO_ROWS: EvaluationResultRow[] = [
  { id: "1", studentId: "2023-0444", studentName: "Alvarez, Sofie Mae", programCode: "BSIT - Bachelor of Science in Information Technology", stageAndTerm: "4th Year / 1st Semester", status: "evaluated", submittedAt: "May 10, 2026, 9:14 AM" },
  { id: "2", studentId: "2023-0512", studentName: "Bautista, Marco Luis", programCode: "BSBA - Bachelor of Science in Business Administration", stageAndTerm: "3rd Year / 1st Semester", status: "not_evaluated", submittedAt: null },
  { id: "3", studentId: "2023-0610", studentName: "Castillo, Andrea Nicole", programCode: "BSIT - Bachelor of Science in Information Technology", stageAndTerm: "4th Year / 1st Semester", status: "evaluated", submittedAt: "May 10, 2026, 10:02 AM" },
  { id: "4", studentId: "2023-0721", studentName: "Dela Cruz, Gabriel Paolo", programCode: "BSED - Bachelor of Secondary Education", stageAndTerm: "2nd Year / 1st Semester", status: "evaluated", submittedAt: "May 11, 2026, 8:45 AM" },
  { id: "5", studentId: "2023-0833", studentName: "Evangelista, Hannah Claire", programCode: "BSHM - Bachelor of Science in Hospitality Management", stageAndTerm: "1st Year / 1st Semester", status: "not_evaluated", submittedAt: null },
];

export function TrackEvaluation() {
  const [filters, setFilters] = useState<EvaluationTrackingFiltersState>(EMPTY_FILTERS);
  const [isLoading] = useState(false);

  const rows = DEMO_ROWS;

  const filteredRows = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return rows.filter((row) => {
      if (filters.status !== ALL && row.status !== filters.status) return false;
      if (filters.programCode !== ALL && !row.programCode.toLowerCase().includes(filters.programCode.toLowerCase())) return false;
      if (filters.semester !== ALL && !row.stageAndTerm.toLowerCase().includes(filters.semester.toLowerCase().replace(" semester", ""))) return false;
      if (filters.yearLevel !== ALL && !row.stageAndTerm.toLowerCase().includes(filters.yearLevel.toLowerCase())) return false;
      if (q && !row.studentId.toLowerCase().includes(q) && !row.studentName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, filters]);

  const activeFilterCount =
    [
      filters.schoolYear,
      filters.semester,
      filters.yearLevel,
      filters.programCode,
      filters.evaluationType,
      filters.status,
    ].filter((v) => v !== ALL).length + (filters.search.trim() ? 1 : 0);

  function setFilter<K extends keyof EvaluationTrackingFiltersState>(
    key: K,
    value: EvaluationTrackingFiltersState[K],
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Track Evaluation</h1>
        <p className="text-sm text-muted-foreground">
          Track which students have not evaluated yet.
        </p>
      </header>

      <EvaluationTrackingFilters
        filters={filters}
        onChange={setFilter}
        onReset={() => setFilters(EMPTY_FILTERS)}
        resultCount={filteredRows.length}
        activeFilterCount={activeFilterCount}
      />

      <EvaluationResultsTable
        rows={filteredRows}
        isLoading={isLoading}
        schoolYearLabel={filters.schoolYear !== ALL ? filters.schoolYear : "All school years"}
        termLabel={filters.semester !== ALL ? filters.semester : "All semesters"}
      />

      <p className="text-xs text-muted-foreground">
        Showing demo data. Connect this page to an evaluation-tracking API endpoint to load live records.
      </p>
    </div>
  );
}

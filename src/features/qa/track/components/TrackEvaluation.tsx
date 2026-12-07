import { useMemo, useState } from "react";
import { EvaluationResultsTable } from "@/features/qa/reports";
import { semesterLabel } from "@/shared/lib/semester";
import { EvaluationTrackingFilters } from "./EvaluationTrackingFilters";
import { useTrackingOptions, useTrackingRows } from "../hooks/useTracking";
import { ALL, SEMESTER_VALUES } from "../constants";
import type { EvaluationTrackingFiltersState } from "../types";

const EMPTY_FILTERS: EvaluationTrackingFiltersState = {
  schoolYear: ALL,
  semester: ALL,
  yearLevel: ALL,
  programCode: ALL,
  evaluationType: ALL,
  status: ALL,
  search: "",
};

export function TrackEvaluation() {
  const [filters, setFilters] = useState<EvaluationTrackingFiltersState>(EMPTY_FILTERS);
  const rowsQuery = useTrackingRows(filters);
  const optionsQuery = useTrackingOptions();

  const rows = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);

  // The student search filters the loaded rows client-side; every other axis
  // is a server-side query parameter.
  const filteredRows = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (row) =>
        row.studentId.toLowerCase().includes(q) ||
        row.studentName.toLowerCase().includes(q),
    );
  }, [rows, filters.search]);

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
        schoolYears={optionsQuery.data?.schoolYears ?? []}
        programs={optionsQuery.data?.programs ?? []}
      />

      {rowsQuery.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load tracking rows. Check your connection and try again.
        </p>
      ) : (
        <EvaluationResultsTable
          rows={filteredRows}
          isLoading={rowsQuery.isLoading}
          schoolYearLabel={filters.schoolYear !== ALL ? filters.schoolYear : "All school years"}
          termLabel={
            filters.semester !== ALL
              ? semesterLabel(SEMESTER_VALUES[filters.semester])
              : "All semesters"
          }
        />
      )}
    </div>
  );
}

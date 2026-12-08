import { useMemo, useState } from "react";
import { EvaluationResultsTable } from "@/features/qa/reports";
import { EvaluationTrackingFilters } from "./EvaluationTrackingFilters";
import { useTrackingOptions, useTrackingRows } from "../hooks/useTracking";
import { ALL } from "../constants";
import type { EvaluationTrackingFiltersState } from "../types";

const EMPTY_FILTERS: EvaluationTrackingFiltersState = {
  evaluationType: ALL,
  educationStage: ALL,
  programCode: ALL,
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
          schoolYears={optionsQuery.data?.schoolYears ?? []}
        />
      )}
    </div>
  );
}

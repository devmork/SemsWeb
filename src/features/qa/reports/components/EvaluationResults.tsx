import { useMemo, useState } from "react";
import { EvaluationResultsFilters } from "./EvaluationResultsFilters";
import { ResultsTable } from "./ResultsTable";
import {
  useEvaluationResultsOptions,
  useEvaluationResultsRows,
  type EvaluationResultsFiltersState,
} from "@/features/qa/reports";

const EMPTY_FILTERS: EvaluationResultsFiltersState = {
  evaluationTypeId: "all",
  schoolYear: "all",
  semester: "all",
};

export function EvaluationResults() {
  const [filters, setFilters] = useState<EvaluationResultsFiltersState>(EMPTY_FILTERS);
  const rowsQuery = useEvaluationResultsRows(filters);
  const optionsQuery = useEvaluationResultsOptions();

  const rows = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);

  function setFilter<K extends keyof EvaluationResultsFiltersState>(
    key: K,
    value: EvaluationResultsFiltersState[K],
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Evaluation Results
        </h1>
        <p className="text-sm text-muted-foreground">
          Average ratings for completed evaluations, filterable by evaluation
          type, school year and semester.
        </p>
      </header>

      <EvaluationResultsFilters
        filters={filters}
        onChange={setFilter}
        onReset={() => setFilters(EMPTY_FILTERS)}
        options={optionsQuery.data ?? { types: [], schoolYears: [], semesters: [] }}
      />

      {rowsQuery.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load evaluation results. Check your connection and try again.
        </p>
      ) : (
        <ResultsTable rows={rows} isLoading={rowsQuery.isLoading} />
      )}
    </div>
  );
}

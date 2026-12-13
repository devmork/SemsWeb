import { useMemo, useState } from "react";
import { EvaluationResultsFilters } from "./EvaluationResultsFilters";
import { ResultsTable } from "./ResultsTable";
import {
  useEvaluationResultsOptions,
  useEvaluationResultsRows,
  type EvaluationResultsFiltersState,
} from "@/features/qa/reports";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";

/** First-option defaults once the filter options have loaded. */
function defaultFilters(
  options: { types: { id: number }[]; schoolYears: string[]; semesters: number[] } | undefined,
): EvaluationResultsFiltersState {
  return {
    evaluationTypeId: options?.types[0] ? String(options.types[0].id) : "",
    schoolYear: options?.schoolYears[0] ?? "",
    semester: options?.semesters[0] != null ? String(options.semesters[0]) : "1",
  };
}

export function EvaluationResults() {
  // No "all" filter: the effective value of each axis is the user's pick,
  // falling back to the first available option once options load.
  const [selection, setSelection] =
    useState<Partial<EvaluationResultsFiltersState>>({});
  const optionsQuery = useEvaluationResultsOptions();
  const defaults = defaultFilters(optionsQuery.data);
  const filters: EvaluationResultsFiltersState = {
    evaluationTypeId: selection.evaluationTypeId ?? defaults.evaluationTypeId,
    schoolYear: selection.schoolYear ?? defaults.schoolYear,
    semester: selection.semester ?? defaults.semester,
  };
  const rowsQuery = useEvaluationResultsRows(filters);

  const rows = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  function setFilter<K extends keyof EvaluationResultsFiltersState>(
    key: K,
    value: EvaluationResultsFiltersState[K],
  ) {
    setSelection((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }

  function handlePageSizeChange(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  return (
    <div className="flex flex-col gap-6">
      <EvaluationResultsFilters
        filters={filters}
        onChange={setFilter}
        options={optionsQuery.data ?? { types: [], schoolYears: [], semesters: [] }}
      />

      {rowsQuery.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load evaluation results. Check your connection and try again.
        </p>
      ) : (
        <ResultsTable
          rows={pagedRows}
          isLoading={rowsQuery.isPending}
          meta={{
            total: rows.length,
            page: safePage,
            pageSize,
            totalPages,
          }}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
    </div>
  );
}

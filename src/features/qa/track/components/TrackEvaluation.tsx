import { useMemo, useState } from "react";
import {
  EvaluationResultsTable,
  type EvaluationFacilityStatus,
  type EvaluationResultRow,
} from "@/features/qa/reports";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { EvaluationTrackingFilters } from "./EvaluationTrackingFilters";
import { StudentEvaluationDetail } from "./StudentEvaluationDetail";
import { useTrackingOptions, useTrackingRows } from "../hooks/useTracking";
import { ALL } from "../constants";
import type { EvaluationTrackingFiltersState } from "../types";

/**
 * Collapses facility rows to one row per student per period per form: the
 * API returns a row per facility session, which would otherwise duplicate
 * the student in the table. The merged row aggregates every facility the
 * student evaluated under that form (shown in the detail view) and is Done
 * only when all of them are Done. Grouping by form keeps the detail's
 * session -> form lookup honest — a merged row always loads the form its
 * facilities actually ran. Teacher rows pass through untouched.
 */
function groupFacilityRows(rows: EvaluationResultRow[]): EvaluationResultRow[] {
  const merged = new Map<string, EvaluationResultRow>();
  const facilityMaps = new Map<string, Map<string, EvaluationFacilityStatus>>();
  const ordered: EvaluationResultRow[] = [];

  for (const row of rows) {
    if (row.evaluationType !== "facility") {
      ordered.push(row);
      continue;
    }
    const key = `${row.studentId}|${row.schoolYear}|${row.semester}|${row.formTitle}`;
    let group = merged.get(key);
    if (!group) {
      group = { ...row, facilities: [] };
      merged.set(key, group);
      facilityMaps.set(key, new Map());
      ordered.push(group);
    }
    const byFacility = facilityMaps.get(key)!;
    const entry: EvaluationFacilityStatus = {
      facilityId: row.facilities?.[0]?.facilityId,
      facilityName: row.facilityName || row.formTitle || "Facility",
      status: row.status,
      submittedAt: row.submittedAt,
      comment: row.facilities?.[0]?.comment ?? null,
      answers: row.facilities?.[0]?.answers ?? [],
    };
    const existing = byFacility.get(entry.facilityName);
    if (
      !existing ||
      (existing.status === "pending" && entry.status === "done") ||
      (existing.status === entry.status &&
        Date.parse(entry.submittedAt ?? "") >
          Date.parse(existing.submittedAt ?? ""))
    ) {
      byFacility.set(entry.facilityName, entry);
    }
  }

  for (const [key, group] of merged) {
    const facilities = [...facilityMaps.get(key)!.values()];
    group.facilities = facilities;
    group.status = facilities.every((f) => f.status === "done")
      ? "done"
      : "pending";
    const latest = facilities
      .map((f) => f.submittedAt)
      .filter((value): value is string => value !== null && value !== undefined)
      .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
    group.submittedAt = latest ?? group.submittedAt;
  }

  return ordered;
}

const EMPTY_FILTERS: EvaluationTrackingFiltersState = {
  evaluationType: ALL,
  educationStage: ALL,
  programCode: ALL,
  status: ALL,
  search: "",
};

export function TrackEvaluation() {
  const [filters, setFilters] = useState<EvaluationTrackingFiltersState>(EMPTY_FILTERS);
  const [selectedRow, setSelectedRow] = useState<EvaluationResultRow | null>(null);
  const rowsQuery = useTrackingRows(filters);
  const optionsQuery = useTrackingOptions();

  const rows = useMemo(() => rowsQuery.data ?? [], [rowsQuery.data]);

  const groupedRows = useMemo(() => groupFacilityRows(rows), [rows]);

  // The student search filters the loaded rows client-side; every other axis
  // is a server-side query parameter.
  const filteredRows = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    if (!q) return groupedRows;
    return groupedRows.filter(
      (row) =>
        row.studentId.toLowerCase().includes(q) ||
        row.studentName.toLowerCase().includes(q),
    );
  }, [groupedRows, filters.search]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = filteredRows.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function setFilter<K extends keyof EvaluationTrackingFiltersState>(
    key: K,
    value: EvaluationTrackingFiltersState[K],
  ) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  }

  function handlePageSizeChange(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  // A student's detail replaces the list; its filters/list state survives
  // because this component stays mounted. Keyed by row so the detail's
  // period and picks reset per student.
  if (selectedRow) {
    return (
      <StudentEvaluationDetail
        key={selectedRow.id}
        row={selectedRow}
        schoolYears={optionsQuery.data?.schoolYears ?? []}
        onBack={() => setSelectedRow(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <EvaluationTrackingFilters
        filters={filters}
        onChange={setFilter}
        programs={optionsQuery.data?.programs ?? []}
      />

      {rowsQuery.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load tracking rows. Check your connection and try again.
        </p>
      ) : (
        <EvaluationResultsTable
          rows={pagedRows}
          isLoading={rowsQuery.isLoading}
          schoolYears={optionsQuery.data?.schoolYears ?? []}
          onView={setSelectedRow}
          meta={{
            total: filteredRows.length,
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

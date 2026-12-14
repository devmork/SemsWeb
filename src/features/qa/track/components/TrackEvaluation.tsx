import { useMemo, useState } from "react";
import {
  EvaluationResultsTable,
  type EvaluationFacilityStatus,
  type EvaluationResultRow,
  type EvaluationTeacherStatus,
} from "@/features/qa/reports";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { EvaluationTrackingFilters } from "./EvaluationTrackingFilters";
import { StudentEvaluationDetail } from "./StudentEvaluationDetail";
import { useTrackingOptions, useTrackingRows } from "../hooks/useTracking";
import { ALL } from "../constants";
import type { EvaluationTrackingFiltersState } from "../types";

/** Row id is the composite "{StudentIdNumber}:{SessionId}". */
function sessionIdOfRowId(id: string): number | undefined {
  const parsed = Number(id.split(":").pop() ?? "");
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

type GroupKind = "facility" | "teacher" | "other";

/** Whether `entry` should replace `existing` for the same target key. */
function preferEntry<T extends { status: string; submittedAt?: string | null | undefined }>(
  existing: T | undefined,
  entry: T,
): boolean {
  return (
    !existing ||
    (existing.status === "pending" && entry.status === "done") ||
    (existing.status === entry.status &&
      Date.parse(entry.submittedAt ?? "") >
        Date.parse(existing.submittedAt ?? ""))
  );
}

function latestSubmittedAt(
  values: (string | null | undefined)[],
): string | undefined {
  return values
    .filter((value): value is string => value !== null && value !== undefined)
    .sort((a, b) => Date.parse(b) - Date.parse(a))[0];
}

/**
 * Collapses API rows to one table row per student per eval type per
 * period: the API returns a row per session, so a student with many
 * sessions/forms under one eval type would otherwise be listed once per
 * session. The merged row aggregates every target (teacher/facility)
 * the student evaluated under that eval type in the period — all of
 * them are listed in the detail view, grouped by the form each ran —
 * and is Done only when every aggregated target is Done. Targets are
 * keyed by session (facilities by their session id, teachers by
 * session + teacher), never by name/title: distinct sessions can share
 * one form title. Future eval types reusing either payload shape merge
 * the same way; an unknown shape keeps its first row per key so the
 * table still shows one row per eval type.
 */
function groupRowsByEvalType(rows: EvaluationResultRow[]): EvaluationResultRow[] {
  const merged = new Map<string, EvaluationResultRow>();
  const groupKinds = new Map<string, GroupKind>();
  const facilityMaps = new Map<string, Map<string, EvaluationFacilityStatus>>();
  const teacherMaps = new Map<string, Map<string, EvaluationTeacherStatus>>();
  const ordered: EvaluationResultRow[] = [];

  for (const row of rows) {
    const hasFacilities = (row.facilities?.length ?? 0) > 0;
    const hasTeachers = (row.teachers?.length ?? 0) > 0;
    const kind: GroupKind =
      row.evaluationType === "facility" || (hasFacilities && !hasTeachers)
        ? "facility"
        : row.evaluationType === "teacher" || (hasTeachers && !hasFacilities)
          ? "teacher"
          : "other";

    const key = `${row.studentId}|${row.evaluationType}|${row.schoolYear}|${row.semester}`;
    let group = merged.get(key);
    if (!group) {
      group =
        kind === "facility"
          ? { ...row, facilities: [] }
          : kind === "teacher"
            ? { ...row, teachers: [] }
            : { ...row };
      merged.set(key, group);
      groupKinds.set(key, kind);
      if (kind === "facility") facilityMaps.set(key, new Map());
      if (kind === "teacher") teacherMaps.set(key, new Map());
      ordered.push(group);
    }

    if (kind === "facility") {
      const byFacility = facilityMaps.get(key)!;
      // One API row is one facility session; carry every facility the
      // row holds (normally exactly one) so none is dropped when
      // several facilities share a row.
      const sourceFacilities: EvaluationFacilityStatus[] =
        row.facilities && row.facilities.length > 0
          ? row.facilities
          : [
              {
                facilityId: row.facilities?.[0]?.facilityId,
                facilityName: row.facilityName || row.formTitle || "Facility",
                status: row.status,
                submittedAt: row.submittedAt,
                comment: null,
                answers: [],
              },
            ];
      for (const source of sourceFacilities) {
        const entry: EvaluationFacilityStatus = {
          facilityId: source.facilityId,
          facilityName: source.facilityName || row.formTitle || "Facility",
          status: source.status,
          submittedAt: source.submittedAt,
          comment: source.comment ?? null,
          answers: source.answers ?? [],
        };
        const facilityKey = String(entry.facilityId ?? entry.facilityName);
        if (preferEntry(byFacility.get(facilityKey), entry)) {
          byFacility.set(facilityKey, entry);
        }
      }
    } else if (kind === "teacher") {
      const byTeacher = teacherMaps.get(key)!;
      for (const source of row.teachers ?? []) {
        const entry: EvaluationTeacherStatus = {
          ...source,
          sessionId: source.sessionId ?? sessionIdOfRowId(row.id),
        };
        const teacherKey = `${entry.sessionId}:${entry.teacherId}`;
        if (preferEntry(byTeacher.get(teacherKey), entry)) {
          byTeacher.set(teacherKey, entry);
        }
      }
    }
    // "other" kinds: first row per key already kept above; later rows
    // of the same student/type/period are duplicates for the table.
  }

  for (const [key, group] of merged) {
    const kind = groupKinds.get(key);
    if (kind === "facility") {
      const facilities = [...facilityMaps.get(key)!.values()];
      group.facilities = facilities;
      if (facilities.length > 0) {
        group.status = facilities.every((f) => f.status === "done")
          ? "done"
          : "pending";
        group.submittedAt =
          latestSubmittedAt(facilities.map((f) => f.submittedAt)) ??
          group.submittedAt;
      }
    } else if (kind === "teacher") {
      const teachers = [...teacherMaps.get(key)!.values()];
      group.teachers = teachers;
      if (teachers.length > 0) {
        group.status = teachers.every((t) => t.status === "done")
          ? "done"
          : "pending";
        group.submittedAt =
          latestSubmittedAt(teachers.map((t) => t.submittedAt)) ??
          group.submittedAt;
      }
    }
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

  const groupedRows = useMemo(() => groupRowsByEvalType(rows), [rows]);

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

import { useMemo, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useEvaluationTypes,
  useFacilityEvaluations,
  useTeacherEvaluations,
} from "../hooks/useEvaluations";
import type { StudentEvaluation } from "../types";
import { EvaluationPageLayout } from "./EvaluationPageLayout";
import { FacilityEvaluationCard } from "./FacilityEvaluationCard";
import { TeacherEvaluationCard } from "./TeacherEvaluationCard";

const ALL = "all";
const NO_TYPE = "none";

/** Select values are strings, so null (unassigned) evaluation types get a sentinel. */
function typeFilterValue(id: number | null): string {
  return id == null ? NO_TYPE : String(id);
}

export function EvaluationList() {
  const teacherQuery = useTeacherEvaluations();
  const facilityQuery = useFacilityEvaluations();
  const typesQuery = useEvaluationTypes();

  const [typeFilter, setTypeFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  // One list: teacher and facility assignments live side by side.
  const evaluations = useMemo<StudentEvaluation[]>(
    () => [...(teacherQuery.data ?? []), ...(facilityQuery.data ?? [])],
    [teacherQuery.data, facilityQuery.data],
  );

  const typeNames = useMemo(() => {
    const names = new Map<number, string>();
    for (const option of typesQuery.data ?? []) {
      names.set(option.evaluationTypeId, option.evaluationTypeName);
    }
    return names;
  }, [typesQuery.data]);

  // Only offer types the student actually has, so the filter can't show empty results.
  const typeOptions = useMemo(() => {
    const options = new Map<string, string>();
    for (const evaluation of evaluations) {
      const value = typeFilterValue(evaluation.evaluationTypeId);
      if (options.has(value)) continue;

      const id = evaluation.evaluationTypeId;
      options.set(
        value,
        id == null
          ? "Unassigned type"
          : typeNames.get(id) ?? `Evaluation type ${id}`,
      );
    }
    return Array.from(options, ([value, label]) => ({ value, label })).sort(
      (a, b) => a.label.localeCompare(b.label),
    );
  }, [evaluations, typeNames]);

  const filtered = useMemo(
    () =>
      evaluations.filter((evaluation) => {
        if (
          typeFilter !== ALL &&
          typeFilterValue(evaluation.evaluationTypeId) !== typeFilter
        ) {
          return false;
        }
        if (statusFilter !== ALL && evaluation.status !== statusFilter) {
          return false;
        }
        return true;
      }),
    [evaluations, typeFilter, statusFilter],
  );

  const typeLabel = (evaluation: StudentEvaluation) => {
    const fallback = evaluation.type === "facility" ? "Facility" : "Teacher";
    const id = evaluation.evaluationTypeId;
    return id == null ? fallback : typeNames.get(id) ?? fallback;
  };

  return (
    <EvaluationPageLayout
      title="Evaluations"
      isLoading={teacherQuery.isPending || facilityQuery.isPending}
      isError={teacherQuery.isError || facilityQuery.isError}
      error={teacherQuery.error ?? facilityQuery.error}
      count={filtered.length}
      total={evaluations.length}
      filters={
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <div className="flex w-full flex-col gap-1.5 sm:w-[200px]">
            <label
              htmlFor="evaluation-type-filter"
              className="text-xs font-medium text-muted-foreground">
              Evaluation type
            </label>
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v ?? ALL)}>
              <SelectTrigger id="evaluation-type-filter">
                <SelectValue placeholder="All types">
                  {(value) =>
                    value === ALL
                      ? "All types"
                      : typeOptions.find((option) => option.value === value)
                          ?.label ?? "All types"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                {typeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex w-full flex-col gap-1.5 sm:w-[160px]">
            <label
              htmlFor="evaluation-status-filter"
              className="text-xs font-medium text-muted-foreground">
              Status
            </label>
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v ?? ALL)}>
              <SelectTrigger id="evaluation-status-filter">
                <SelectValue placeholder="All status">
                  {(value) =>
                    value === "pending"
                      ? "Pending"
                      : value === "completed"
                        ? "Completed"
                        : "All status"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      }>
      {filtered.map((evaluation) =>
        evaluation.type === "facility" ? (
          <FacilityEvaluationCard
            key={`${evaluation.evaluationSessionId}-${evaluation.facilityId}`}
            evaluation={evaluation}
            typeLabel={typeLabel(evaluation)}
          />
        ) : (
          <TeacherEvaluationCard
            key={evaluation.subjectOfferingId}
            evaluation={evaluation}
            typeLabel={typeLabel(evaluation)}
          />
        ),
      )}
    </EvaluationPageLayout>
  );
}

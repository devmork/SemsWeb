import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  useStudentEvaluations,
  useEvaluationTypes,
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
  const evaluationsQuery = useStudentEvaluations();
  const typesQuery = useEvaluationTypes();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  // One list: teacher and facility evaluations live side by side.
  const evaluations = useMemo<StudentEvaluation[]>(
    () => evaluationsQuery.data ?? [],
    [evaluationsQuery.data],
  );

  const typeNames = useMemo(() => {
    const names = new Map<number | null, string>();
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

  const trimmedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      evaluations.filter((evaluation) => {
        if (trimmedQuery) {
          const haystacks = [
            evaluation.title,
            evaluation.targetName,
            evaluation.targetSubtitle,
            evaluation.teacherName,
            evaluation.subjectCode,
            evaluation.subjectDescription,
            evaluation.section,
            evaluation.facilityName,
            evaluation.schoolYear,
          ]
            .filter(Boolean)
            .map((value) => value!.toLowerCase());
          if (!haystacks.some((value) => value.includes(trimmedQuery))) {
            return false;
          }
        }
        if (
          typeFilter !== ALL &&
          typeFilterValue(evaluation.evaluationTypeId ?? null) !== typeFilter
        ) {
          return false;
        }
        if (statusFilter !== ALL && evaluation.status !== statusFilter) {
          return false;
        }
        return true;
      }),
    [evaluations, trimmedQuery, typeFilter, statusFilter],
  );

  const typeLabel = (evaluation: StudentEvaluation) => {
    const fallback = evaluation.type === "facility" ? "Facility" : "Teacher";
    const id = evaluation.evaluationTypeId;
    return id == null ? fallback : typeNames.get(id) ?? fallback;
  };

  return (
    <EvaluationPageLayout
      isLoading={evaluationsQuery.isPending}
      isError={evaluationsQuery.isError}
      error={evaluationsQuery.error}
      count={filtered.length}
      filters={
        <div className="flex w-full flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="relative w-full sm:w-80">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              name="evaluation-search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search evaluations…"
              aria-label="Search evaluations"
              className="pl-9"
            />
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <div className="w-full sm:w-[200px]">
            <Select value={typeFilter} onValueChange={(v) => setTypeFilter(v ?? ALL)}>
              <SelectTrigger id="evaluation-type-filter" aria-label="Evaluation type" className="w-full">
                <SelectValue placeholder="All Evaluation Types">
                  {(value) =>
                    value === ALL
                      ? "All Evaluation Types"
                      : typeOptions.find((option) => option.value === value)
                          ?.label ?? "All Evaluation Types"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Evaluation Types</SelectItem>
                {typeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full sm:w-[200px]">
            <Select
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v ?? ALL)}>
              <SelectTrigger id="evaluation-status-filter" aria-label="Status" className="w-full">
                <SelectValue placeholder="All Status">
                  {(value) =>
                    value === "pending"
                      ? "Pending"
                      : value === "completed"
                        ? "Completed"
                        : "All Status"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          </div>
        </div>
      }>
      {filtered.map((evaluation) =>
        evaluation.type === "facility" ? (
          <FacilityEvaluationCard
            key={`${evaluation.sessionId}-${evaluation.facilityId}`}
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

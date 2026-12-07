import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  EvaluationResultsFiltersState,
  EvaluationResultsOptions,
} from "@/features/qa/reports";
import { SEMESTERS, semesterLabel } from "@/shared/lib/semester";

interface EvaluationResultsFiltersProps {
  filters: EvaluationResultsFiltersState;
  onChange: <K extends keyof EvaluationResultsFiltersState>(
    key: K,
    value: EvaluationResultsFiltersState[K],
  ) => void;
  onReset: () => void;
  /** Real filter options from the results options endpoint. */
  options: EvaluationResultsOptions;
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </div>
  );
}

export function EvaluationResultsFilters({
  filters,
  onChange,
  onReset,
  options,
}: EvaluationResultsFiltersProps) {
  const activeFilterCount =
    (filters.evaluationTypeId !== "all" ? 1 : 0) +
    (filters.schoolYear !== "all" ? 1 : 0) +
    (filters.semester !== "all" ? 1 : 0);

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle>Filter Results</CardTitle>
          <CardDescription>
            {activeFilterCount > 0
              ? `${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} active`
              : ""}
          </CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          disabled={activeFilterCount === 0}>
          Reset
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <FilterField label="Evaluation Type">
            <Select
              value={filters.evaluationTypeId}
              onValueChange={(v) => onChange("evaluationTypeId", v ?? "all")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All types</SelectItem>
                {options.types.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="School Year">
            <Select
              value={filters.schoolYear}
              onValueChange={(v) => onChange("schoolYear", v ?? "all")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All school years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All school years</SelectItem>
                {options.schoolYears.map((y) => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="Semester">
            <Select
              value={filters.semester}
              onValueChange={(v) => onChange("semester", v ?? "all")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All semesters" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All semesters</SelectItem>
                {SEMESTERS.map((s) => (
                  <SelectItem key={s.value} value={String(s.value)}>
                    {semesterLabel(s.value)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>
        </div>
      </CardContent>
    </Card>
  );
}

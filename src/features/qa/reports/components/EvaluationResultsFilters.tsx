import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  options,
}: EvaluationResultsFiltersProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Filter Results</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-3">
          <FilterField label="Evaluation Type">
            <Select
              value={filters.evaluationTypeId}
              onValueChange={(v) => onChange("evaluationTypeId", v ?? "")}
              disabled={options.types.length === 0}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select type…">
                  {(value) =>
                    options.types.find((t) => String(t.id) === value)?.name ??
                    "Select type…"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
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
              onValueChange={(v) => onChange("schoolYear", v ?? "")}
              disabled={options.schoolYears.length === 0}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select school year…" />
              </SelectTrigger>
              <SelectContent>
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
              onValueChange={(v) => onChange("semester", v ?? "")}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select semester…">
                  {(value) =>
                    value ? semesterLabel(Number(value)) : "Select semester…"
                  }
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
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

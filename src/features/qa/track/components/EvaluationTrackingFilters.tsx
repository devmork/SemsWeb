import type { ReactNode } from "react";
import { IconSearch } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ALL,
  EDUCATION_STAGE_OPTIONS,
  EVALUATION_TYPE_OPTIONS,
  STATUS_OPTIONS,
} from "../constants";
import type { EvaluationTrackingFiltersState } from "../types";

interface EvaluationTrackingFiltersProps {
  filters: EvaluationTrackingFiltersState;
  onChange: <K extends keyof EvaluationTrackingFiltersState>(
    key: K,
    value: EvaluationTrackingFiltersState[K],
  ) => void;
  onReset: () => void;
  /** Real program code + name pairs from the tracking options endpoint. */
  programs: { programCode: string; programName: string }[];
}

function FilterField({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function EvaluationTrackingFilters({
  filters,
  onChange,
  onReset,
  programs,
}: EvaluationTrackingFiltersProps) {
  const activeFilterCount =
    [
      filters.evaluationType,
      filters.educationStage,
      filters.programCode,
      filters.status,
    ].filter((v) => v !== ALL).length + (filters.search.trim() ? 1 : 0);

  // Triggers show just the selected option's label, never its raw value
  // ("all", "done", a bare program code stay internal only).
  const selectedTypeLabel =
    filters.evaluationType === ALL ? "All evaluation types" : filters.evaluationType;
  const selectedStageLabel =
    filters.educationStage === ALL ? "All stages" : filters.educationStage;
  const selectedProgram = programs.find(
    (p) => p.programCode === filters.programCode,
  );
  const selectedProgramLabel =
    filters.programCode === ALL
      ? "All programs"
      : selectedProgram
        ? selectedProgram.programName
          ? `${selectedProgram.programCode} - ${selectedProgram.programName}`
          : selectedProgram.programCode
        : filters.programCode;
  const selectedStatusLabel =
    STATUS_OPTIONS.find((o) => o.value === filters.status)?.label ??
    "All Status";

  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <CardTitle>Filter Details</CardTitle>
        <Button variant="outline" size="sm" onClick={onReset} disabled={activeFilterCount === 0}>
          Reset
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FilterField>
            <Select value={filters.evaluationType} onValueChange={(v) => onChange("evaluationType", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by evaluation type" className="w-full">
                <SelectValue placeholder="All evaluation types">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedTypeLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All evaluation types</SelectItem>
                {EVALUATION_TYPE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField>
            <Select value={filters.educationStage} onValueChange={(v) => onChange("educationStage", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by education stage" className="w-full">
                <SelectValue placeholder="All stages">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedStageLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All stages</SelectItem>
                {EDUCATION_STAGE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField>
            <Select value={filters.programCode} onValueChange={(v) => onChange("programCode", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by program code" className="w-full">
                <SelectValue placeholder="All programs">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedProgramLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All programs</SelectItem>
                {programs.map((p) => (
                  <SelectItem key={p.programCode} value={p.programCode}>
                    {p.programName ? `${p.programCode} - ${p.programName}` : p.programCode}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField>
            <Select value={filters.status} onValueChange={(v) => onChange("status", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by status" className="w-full">
                <SelectValue placeholder="All Status">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedStatusLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>
        </div>

        <div className="relative">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            placeholder="Search student ID or name"
            aria-label="Search student ID or name"
            className="pl-9"
          />
        </div>
      </CardContent>
    </Card>
  );
}

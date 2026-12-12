import type { ReactNode } from "react";
import { IconSearch } from "@tabler/icons-react";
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
  /** Real program code + name pairs from the tracking options endpoint. */
  programs: { programCode: string; programName: string }[];
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </div>
  );
}

/**
 * "SHS-STEM - Senior High School - STEM" repeats the track suffix that the
 * program name already ends with — show just the name in that case.
 */
function programLabel(code: string, name?: string): string {
  if (!name) return code;
  const suffix = code.split("-").pop();
  return suffix && name.endsWith(`- ${suffix}`) ? name : `${code} - ${name}`;
}

export function EvaluationTrackingFilters({
  filters,
  onChange,
  programs,
}: EvaluationTrackingFiltersProps) {

  // Triggers show just the selected option's label, never its raw value
  // ("all", "done", a bare program code stay internal only).
  const selectedTypeLabel =
    filters.evaluationType === ALL ? "All Evaluation Types" : filters.evaluationType;
  const selectedStageLabel =
    filters.educationStage === ALL ? "All Year Level" : filters.educationStage;
  const selectedProgram = programs.find(
    (p) => p.programCode === filters.programCode,
  );
  const selectedProgramLabel =
    filters.programCode === ALL
      ? "All Programs"
      : selectedProgram
        ? programLabel(selectedProgram.programCode, selectedProgram.programName)
        : filters.programCode;
  const selectedStatusLabel =
    STATUS_OPTIONS.find((o) => o.value === filters.status)?.label ??
    "All Status";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Filter Details</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FilterField label="Evaluation Type">
            <Select value={filters.evaluationType} onValueChange={(v) => onChange("evaluationType", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by evaluation type" className="w-full">
                <SelectValue placeholder="All Evaluation Types">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedTypeLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Evaluation Types</SelectItem>
                {EVALUATION_TYPE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Year Level">
            <Select value={filters.educationStage} onValueChange={(v) => onChange("educationStage", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by year level" className="w-full">
                <SelectValue placeholder="All Year Level">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedStageLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Year Level</SelectItem>
                {EDUCATION_STAGE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Program">
            <Select value={filters.programCode} onValueChange={(v) => onChange("programCode", v ?? ALL)}>
              <SelectTrigger aria-label="Filter by program code" className="w-full">
                <SelectValue placeholder="All Programs">
                  {() => (
                    <span className="truncate font-medium text-foreground">
                      {selectedProgramLabel}
                    </span>
                  )}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All Programs</SelectItem>
                {programs.map((p) => (
                  <SelectItem key={p.programCode} value={p.programCode}>
                    {programLabel(p.programCode, p.programName)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Status">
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
            type="search"
            name="track-student-search"
            autoComplete="off"
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            placeholder="Search student ID or name…"
            aria-label="Search student ID or name"
            className="pl-9"
          />
        </div>
      </CardContent>
    </Card>
  );
}

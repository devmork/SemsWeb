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

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </div>
  );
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
          <FilterField label="Evaluation Type">
            <Select value={filters.evaluationType} onValueChange={(v) => onChange("evaluationType", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                {EVALUATION_TYPE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Education Stage">
            <Select value={filters.educationStage} onValueChange={(v) => onChange("educationStage", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All stages" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All stages</SelectItem>
                {EDUCATION_STAGE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>

          <FilterField label="Program Code">
            <Select value={filters.programCode} onValueChange={(v) => onChange("programCode", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All programs" /></SelectTrigger>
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

          <FilterField label="Status">
            <Select value={filters.status} onValueChange={(v) => onChange("status", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All statuses" /></SelectTrigger>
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

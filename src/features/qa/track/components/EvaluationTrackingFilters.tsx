import type { ReactNode } from "react";
import { IconSearch } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EVALUATION_TYPE_LABELS } from "@/features/qa/reports";
import type { EvaluationTrackingFiltersState } from "../types";

interface EvaluationTrackingFiltersProps {
  filters: EvaluationTrackingFiltersState;
  onChange: <K extends keyof EvaluationTrackingFiltersState>(
    key: K,
    value: EvaluationTrackingFiltersState[K],
  ) => void;
  onReset: () => void;
  resultCount: number;
  activeFilterCount: number;
  /** Real school years from the tracking options endpoint. */
  schoolYears: string[];
  /** Real program code + name pairs from the tracking options endpoint. */
  programs: { programCode: string; programName: string }[];
}

const ALL = "all";

const SEMESTERS = ["1st Semester", "2nd Semester", "Summer"];
const YEAR_LEVELS = ["1st Year", "2nd Year", "3rd Year", "4th Year"];
const EVALUATION_TYPES = Object.values(EVALUATION_TYPE_LABELS);
const STATUS_OPTIONS = [
  { value: ALL, label: "All statuses" },
  { value: "done", label: "Done" },
  { value: "pending", label: "Pending" },
];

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
  resultCount,
  activeFilterCount,
  schoolYears,
  programs,
}: EvaluationTrackingFiltersProps) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <CardTitle>Filter Details</CardTitle>
          <CardDescription>
            {resultCount} student{resultCount === 1 ? "" : "s"}
            {activeFilterCount > 0
              ? ` • ${activeFilterCount} filter${activeFilterCount === 1 ? "" : "s"} active`
              : ""}
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={onReset} disabled={activeFilterCount === 0}>
          Reset
        </Button>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <FilterField label="School Year">
            <Select value={filters.schoolYear} onValueChange={(v) => onChange("schoolYear", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All school years" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All school years</SelectItem>
                {schoolYears.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="Semester">
            <Select value={filters.semester} onValueChange={(v) => onChange("semester", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All semesters" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All semesters</SelectItem>
                {SEMESTERS.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
              </SelectContent>
            </Select>
          </FilterField>
          <FilterField label="Year Level">
            <Select value={filters.yearLevel} onValueChange={(v) => onChange("yearLevel", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All year levels" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All year levels</SelectItem>
                {YEAR_LEVELS.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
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
          <FilterField label="Evaluation Type">
            <Select value={filters.evaluationType} onValueChange={(v) => onChange("evaluationType", v ?? ALL)}>
              <SelectTrigger className="w-full"><SelectValue placeholder="All types" /></SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                {EVALUATION_TYPES.map((v) => <SelectItem key={v} value={v}>{v}</SelectItem>)}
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
            placeholder="Search by student ID or name"
            aria-label="Search by student ID or name"
            className="pl-9"
          />
        </div>
      </CardContent>
    </Card>
  );
}

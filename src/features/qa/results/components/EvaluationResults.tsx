import { useMemo, useState, type ReactNode } from "react";
import {
  IconChartBar,
  IconInbox,
  IconSearch,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { cn } from "@/shared/lib/utils";
import {
  DEFAULT_FILTERS,
  EDUCATIONAL_STAGES,
  EVALUATION_TYPES,
  PROGRAM_CODES,
  SCHOOL_YEARS,
  SPECIFIC_EVALUATIONS,
  STATUS_OPTIONS,
  TERMS,
  toOptions,
} from "../constants";
import { useEvaluationResults } from "../hooks/useEvaluationResults";
import type {
  EvaluationResultFilters,
  EvaluationStatus,
  EvaluationStatusFilter,
  FilterOption,
} from "../types";

function StateCard({
  icon,
  title,
  description,
  tone = "muted",
}: {
  icon: ReactNode;
  title: string;
  description: string;
  tone?: "muted" | "error";
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
      <div
        className={cn(
          "flex size-12 items-center justify-center rounded-full",
          tone === "error"
            ? "bg-destructive/10 text-destructive"
            : "bg-muted text-muted-foreground",
        )}>
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: EvaluationStatus }) {
  const isEvaluated = status === "evaluated";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        isEvaluated ? "bg-success/10 text-success" : "bg-warning/10 text-warning",
      )}>
      <span
        aria-hidden
        className={cn(
          "size-1.5 rounded-full",
          isEvaluated ? "bg-success" : "bg-warning",
        )}
      />
      {isEvaluated ? "Evaluated" : "Not Evaluated"}
    </span>
  );
}

const DATE_FORMAT = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

/** `2026-11-18T09:42:00` → "Nov 18, 2026 - 09:42 AM", or an em dash. */
function formatSubmittedAt(value: string | null): string {
  if (!value) return "—";
  const submitted = new Date(value);
  if (Number.isNaN(submitted.getTime())) return "—";
  return `${DATE_FORMAT.format(submitted)} - ${TIME_FORMAT.format(submitted)}`;
}

function FilterField({
  label,
  value,
  options,
  onChange,
  accent = false,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  accent?: boolean;
}) {
  const displayValue = (current: string) =>
    options.find((option) => option.value === current)?.label ?? current;

  return (
    <div className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next ?? value)}>
        <SelectTrigger
          aria-label={label}
          className={cn(
            "w-full",
            accent && "border-brand-accent ring-3 ring-brand-accent/30",
          )}>
          <SelectValue>{displayValue}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export function EvaluationResults() {
  const [filters, setFilters] =
    useState<EvaluationResultFilters>(DEFAULT_FILTERS);
  const { data, isPending, isError, error } = useEvaluationResults(filters);

  // A fresh `[]` each render would re-trigger every `rows`-derived memo.
  const rows = useMemo(() => data?.rows ?? [], [data]);
  const total = data?.total ?? 0;

  const counts = useMemo(() => {
    const evaluated = rows.filter((row) => row.status === "evaluated").length;
    return { evaluated, notEvaluated: rows.length - evaluated };
  }, [rows]);

  const setFilter = <K extends keyof EvaluationResultFilters>(
    key: K,
    value: EvaluationResultFilters[K],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Evaluations Results
        </h1>
        <p className="text-sm text-muted-foreground">
          Filter students by academic year, program code, and evaluation
          completion status.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Filter Details</CardTitle>
          <CardDescription>
            {rows.length} student{rows.length === 1 ? "" : "s"} ·{" "}
            {counts.evaluated} Evaluated · {counts.notEvaluated} Not Evaluated
          </CardDescription>
          <CardAction>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setFilters(DEFAULT_FILTERS)}>
              Reset
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <FilterField
              label="School Year"
              value={filters.schoolYear}
              options={toOptions(SCHOOL_YEARS)}
              onChange={(value) => setFilter("schoolYear", value)}
            />
            <FilterField
              label="Term"
              value={filters.term}
              options={toOptions(TERMS)}
              onChange={(value) => setFilter("term", value)}
            />
            <FilterField
              label="Educational Stage"
              value={filters.educationalStage}
              options={toOptions(EDUCATIONAL_STAGES)}
              onChange={(value) => setFilter("educationalStage", value)}
            />
            <FilterField
              label="Program Code"
              value={filters.programCode}
              options={toOptions(PROGRAM_CODES)}
              onChange={(value) => setFilter("programCode", value)}
            />
            <FilterField
              label="Evaluation Type"
              value={filters.evaluationType}
              options={toOptions(EVALUATION_TYPES)}
              onChange={(value) => setFilter("evaluationType", value)}
            />
            <FilterField
              label="Specific Evaluation"
              value={filters.specificEvaluation}
              options={toOptions(SPECIFIC_EVALUATIONS)}
              onChange={(value) => setFilter("specificEvaluation", value)}
            />
            <FilterField
              label="Evaluation Status"
              value={filters.status}
              options={STATUS_OPTIONS}
              onChange={(value) =>
                setFilter("status", value as EvaluationStatusFilter)
              }
              accent
            />

            <div className="relative sm:col-span-2 xl:col-span-4">
              <IconSearch
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                aria-label="Search student ID or name"
                placeholder="Search student ID or name..."
                className="pl-8"
                value={filters.search}
                onChange={(event) => setFilter("search", event.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {isPending ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-sm">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-full" />
          ))}
        </div>
      ) : isError ? (
        <StateCard
          tone="error"
          icon={<IconChartBar className="size-5" />}
          title="Couldn't load evaluation results"
          description={
            error instanceof Error
              ? error.message
              : "Check your connection and try again."
          }
        />
      ) : rows.length === 0 ? (
        <StateCard
          icon={<IconInbox className="size-5" />}
          title="No students match these filters"
          description="Try a different school year, program code, or evaluation status."
        />
      ) : (
        <>
          <ResponsiveTable
            ariaLabel="Evaluation results by student"
            minWidth="860px"
            items={rows}
            rowKey={(row) => row.studentId}
            columns={[
              {
                header: "Student ID",
                primary: true,
                cell: (row) => (
                  <span className="font-medium tabular-nums text-foreground">
                    {row.studentId}
                  </span>
                ),
              },
              {
                header: "Student Name",
                cell: (row) => (
                  <span className="break-words text-foreground">
                    {row.studentName}
                  </span>
                ),
              },
              {
                header: "Program Code",
                cell: (row) => (
                  <span className="text-muted-foreground">{row.programCode}</span>
                ),
              },
              {
                header: "Stage & Term",
                cell: (row) => (
                  <span className="whitespace-nowrap text-muted-foreground">
                    {row.educationalStage}·{row.term}
                  </span>
                ),
              },
              {
                header: "Status",
                cell: (row) => <StatusPill status={row.status} />,
              },
              {
                header: "Submitted At",
                cell: (row) => (
                  <span className="whitespace-nowrap text-muted-foreground">
                    {formatSubmittedAt(row.submittedAt)}
                  </span>
                ),
              },
            ]}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-sm">
            <span className="tabular-nums">
              Showing {rows.length} of {total} records
            </span>
            <span>Guidance & Faculty Evaluation</span>
          </div>
        </>
      )}
    </div>
  );
}

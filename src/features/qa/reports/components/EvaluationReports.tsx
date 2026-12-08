import { useMemo, useState, type ReactNode } from "react";
import { IconEye, IconInbox } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { SEMESTERS, semesterLabel } from "@/shared/lib/semester";
import { useSessions } from "@/features/qa/sessions";
import {
  useFacilityReports,
  useTeacherReports,
} from "../hooks/useEvaluationReports";
import { EVALUATION_TYPE_LABELS } from "../constants";
import type { EvaluationKind, EvaluationReportQuery } from "../types";
import { EvaluationReportDetail } from "./EvaluationReportDetail";
import { RatingBar, RemarksPill } from "./RatingBar";

interface SelectedReport {
  kind: EvaluationKind;
  id: string;
  name: string;
}

function formatRating(rating: number | null): string {
  return rating === null ? "—" : rating.toFixed(2);
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
    </div>
  );
}

export function EvaluationReports() {
  const [evaluationTypeLabel, setEvaluationTypeLabel] = useState(
    EVALUATION_TYPE_LABELS.teacher,
  );
  const kind: EvaluationKind =
    evaluationTypeLabel === EVALUATION_TYPE_LABELS.facility
      ? "facility"
      : "teacher";
  const [pickedSchoolYear, setPickedSchoolYear] = useState<string | null>(null);
  const [pickedTerm, setPickedTerm] = useState<number | null>(null);
  const [selected, setSelected] = useState<SelectedReport | null>(null);

  const { data: pagedSessions } = useSessions({ page: 1, pageSize: 100 });
  const sessions = useMemo(
    () => pagedSessions?.data ?? [],
    [pagedSessions],
  );
  const schoolYears = useMemo(() => {
    const years = new Set<string>();
    for (const session of sessions) {
      if (session.schoolYear) years.add(session.schoolYear);
    }
    return [...years].sort((a, b) => b.localeCompare(a));
  }, [sessions]);
  const latestSession = useMemo(() => {
    if (sessions.length === 0) return null;
    return [...sessions].sort((a, b) => {
      const byYear = (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "");
      return byYear !== 0 ? byYear : b.semester - a.semester;
    })[0];
  }, [sessions]);

  const schoolYear =
    pickedSchoolYear ?? latestSession?.schoolYear ?? schoolYears[0] ?? "";
  const term = pickedTerm ?? latestSession?.semester ?? 1;

  const query = useMemo<EvaluationReportQuery>(
    () => ({ schoolYear, term }),
    [schoolYear, term],
  );

  const teacherReports = useTeacherReports(
    query,
    kind === "teacher" && schoolYear !== "",
  );
  const facilityReports = useFacilityReports(
    query,
    kind === "facility" && schoolYear !== "",
  );
  const active = kind === "teacher" ? teacherReports : facilityReports;

  if (selected) {
    return (
      <EvaluationReportDetail
        kind={selected.kind}
        targetId={selected.id}
        targetName={selected.name}
        query={query}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Evaluation Reports
        </h1>
        <p className="text-sm text-muted-foreground">
          {kind === "teacher"
            ? "Average rating and remarks per teacher, with per-category and per-question breakdowns."
            : "Average rating and remarks per facility, with per-category and per-question breakdowns."}
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Filter Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <FilterField label="Evaluation Type">
              <Select
                value={evaluationTypeLabel}
                onValueChange={(v) => setEvaluationTypeLabel(v ?? EVALUATION_TYPE_LABELS.teacher)}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="All types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={EVALUATION_TYPE_LABELS.teacher}>
                    {EVALUATION_TYPE_LABELS.teacher}
                  </SelectItem>
                  <SelectItem value={EVALUATION_TYPE_LABELS.facility}>
                    {EVALUATION_TYPE_LABELS.facility}
                  </SelectItem>
                </SelectContent>
              </Select>
            </FilterField>

            <FilterField label="School Year">
              <Select
                value={schoolYear || null}
                onValueChange={(v) => setPickedSchoolYear(v ?? null)}
                disabled={schoolYears.length === 0}>
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      schoolYears.length === 0
                        ? "No school years available"
                        : "Select school year"
                    }>
                    {(value) =>
                      value === null || value === ""
                        ? "Select school year"
                        : String(value)
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {schoolYears.map((year) => (
                    <SelectItem key={year} value={year}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterField>

            <FilterField label="Term">
              <Select
                value={String(term)}
                onValueChange={(v) =>
                  setPickedTerm(v ? Number(v) : null)
                }>
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {(value) =>
                      SEMESTERS.find((s) => String(s.value) === String(value))
                        ?.label ?? semesterLabel(term)
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((semester) => (
                    <SelectItem key={semester.value} value={String(semester.value)}>
                      {semester.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FilterField>
          </div>
        </CardContent>
      </Card>

      {active.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load evaluation reports. Check your connection and try
          again.
        </p>
      ) : active.isPending ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-sm">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (active.data ?? []).length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconInbox className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">
              No reports for this period
            </p>
            <p className="text-sm text-muted-foreground">
              Results appear here once evaluations are submitted for the
              selected school year and term.
            </p>
          </div>
        </div>
      ) : kind === "teacher" ? (
        <ResponsiveTable
          ariaLabel="Teacher evaluation reports"
          minWidth="820px"
          items={teacherReports.data ?? []}
          rowKey={(row) => row.teacherId}
          columns={[
            {
              header: "Teacher ID",
              cell: (row) => (
                <span className="font-medium text-foreground">{row.teacherId}</span>
              ),
            },
            {
              header: "Teacher Name",
              primary: true,
              cell: (row) => row.teacherName,
            },
            {
              header: "Rating",
              cell: (row) => (
                <span className="flex items-center gap-2">
                  <RatingBar rating={row.rating} className="w-24 shrink-0" />
                  <span className="font-medium tabular-nums text-foreground">
                    {formatRating(row.rating)}
                  </span>
                </span>
              ),
            },
            {
              header: "Remarks",
              cell: (row) => <RemarksPill rating={row.rating} />,
            },
            {
              header: "Action",
              className: "text-right",
              cell: (row) => (
                <div className="flex items-center justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`View report for ${row.teacherName}`}
                    onClick={() =>
                      setSelected({
                        kind: "teacher",
                        id: row.teacherId,
                        name: row.teacherName,
                      })
                    }>
                    <IconEye /> View
                  </Button>
                </div>
              ),
            },
          ]}
        />
      ) : (
        <ResponsiveTable
          ariaLabel="Facility evaluation reports"
          minWidth="700px"
          items={facilityReports.data ?? []}
          rowKey={(row) => row.facilityId}
          columns={[
            {
              header: "Facility Name",
              primary: true,
              cell: (row) => (
                <span className="font-medium text-foreground">
                  {row.facilityName}
                </span>
              ),
            },
            {
              header: "Rating",
              cell: (row) => (
                <span className="flex items-center gap-2">
                  <RatingBar rating={row.rating} className="w-24 shrink-0" />
                  <span className="font-medium tabular-nums text-foreground">
                    {formatRating(row.rating)}
                  </span>
                </span>
              ),
            },
            {
              header: "Remarks",
              cell: (row) => <RemarksPill rating={row.rating} />,
            },
            {
              header: "Action",
              className: "text-right",
              cell: (row) => (
                <div className="flex items-center justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`View report for ${row.facilityName}`}
                    onClick={() =>
                      setSelected({
                        kind: "facility",
                        id: row.facilityId,
                        name: row.facilityName,
                      })
                    }>
                    <IconEye /> View
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}
    </div>
  );
}

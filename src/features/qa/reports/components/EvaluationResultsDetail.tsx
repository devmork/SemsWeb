import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvaluationResultsDetail } from "../hooks/useEvaluationResults";
import { EvaluationSummaryPanel } from "./EvaluationSummaryPanel";
import { CategoriesPanel } from "./CategoriesPanel";
import { ReportPreviewDialog } from "./ReportPreviewDialog";
import { semesterLabel } from "@/shared/lib/semester";
import { bandClasses } from "@/shared/lib/ratingBand";

interface EvaluationResultsDetailProps {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string | undefined;
  semester: number | undefined;
}

export function EvaluationResultsDetail({
  targetId,
  evaluationTypeId,
  schoolYear,
  semester,
}: EvaluationResultsDetailProps) {
  const { data, isPending, isError } = useEvaluationResultsDetail(
    targetId,
    evaluationTypeId,
    schoolYear,
    semester,
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Couldn&apos;t load this result. Check your connection and try again.
      </div>
    );
  }

  const yearLabel = data.schoolYear || "—";
  const termLabel = data.semester != null ? semesterLabel(data.semester) : "—";
  const summaryKind = data.evaluationTypeName.toLowerCase().includes("facility")
    ? "facility"
    : "teacher";
  const summarySlot =
    data.schoolYear && data.semester != null ? (
      <EvaluationSummaryPanel
        kind={summaryKind}
        summaryKey={{
          targetId,
          evaluationTypeId,
          schoolYear: data.schoolYear,
          semester: data.semester,
        }}
      />
    ) : (
      <p className="text-sm text-muted-foreground">
        Select a school year and semester to generate a summary.
      </p>
    );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="w-32 justify-self-start"
          render={
            <Link to="/qa/reports/results">
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Back
            </Link>
          }
        />
        <div className="flex min-w-0 flex-col items-center gap-1.5">
          <h1 className="max-w-[40vw] truncate text-center text-xl font-semibold tracking-tight text-foreground">
            {data.targetName}
          </h1>
          {data.schoolYear ? (
            <Badge variant="secondary" className="gap-1.5">
              <CalendarDays className="size-3" aria-hidden="true" />
              {yearLabel} · {termLabel}
            </Badge>
          ) : null}
        </div>
        <Button onClick={() => setPreviewOpen(true)} className="justify-self-end">
          Export Report
        </Button>
      </div>

      {/* Overall Rating */}
      <Card>
        <CardContent className="space-y-3 p-5">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Overall Rating
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-[32px] leading-none font-bold tabular-nums text-foreground">
              {data.overallRating.toFixed(2)}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-primary/10">
            <div
              className="h-full rounded-full bg-brand-accent"
              style={{ width: `${Math.min(100, (data.overallRating / 5) * 100)}%` }}
            />
          </div>
          <div
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ${bandClasses(data.ratingBand)}`}>
            <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden="true" />
            {data.ratingBand}
          </div>
        </CardContent>
      </Card>

      {/* Categories tabs + Questions / Summary */}
      <CategoriesPanel categories={data.categories} summarySlot={summarySlot} />

      <ReportPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        detail={data}
        summaryKey={
          data.schoolYear && data.semester != null
            ? {
                targetId,
                evaluationTypeId,
                schoolYear: data.schoolYear,
                semester: data.semester,
              }
            : null
        }
      />
    </div>
  );
}

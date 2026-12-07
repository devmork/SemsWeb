import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { Link } from "@tanstack/react-router";
import type { EvaluationResultsRow } from "@/features/qa/reports";
import { cn } from "@/shared/lib/utils";

interface ResultsTableProps {
  rows: EvaluationResultsRow[];
  isLoading: boolean;
}

function targetColumnHeader(evaluationTypeName: string): string {
  const name = evaluationTypeName.toLowerCase();
  if (name === "subject teacher") return "Teacher Name";
  if (name === "facility") return "Facility Name";
  return "Target";
}

function bandClasses(band: string): string {
  const b = band.toLowerCase();
  if (b === "good" || b === "excellent") {
    return cn("border border-success/20 bg-success/10 text-success");
  }
  if (b === "fair") {
    return cn("border border-warning/20 bg-warning/10 text-warning");
  }
  // Poor / Very Poor — muted
  return cn("border border-muted bg-muted text-muted-foreground");
}

export function ResultsTable({ rows, isLoading }: ResultsTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-sm">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card p-12 text-center shadow-sm">
        <p className="text-base font-semibold text-foreground">
          No results match these filters
        </p>
        <p className="text-sm text-muted-foreground">
          Try adjusting or clearing filters to see results.
        </p>
      </div>
    );
  }

  // All rows share one evaluation type when a type filter is applied; the
  // column heading mirrors that type, falling back to the generic label.
  const first = rows[0];
  const header = first ? targetColumnHeader(first.evaluationTypeName) : "Target";

  return (
    <div className="flex flex-col gap-0">
      <ResponsiveTable
        ariaLabel="Evaluation results"
        minWidth="1240px"
        items={rows}
        rowKey={(row) => row.id}
        columns={[
          {
            header,
            primary: true,
            cell: (row) => (
              <span className="font-medium text-foreground">{row.targetName}</span>
            ),
          },
          {
            header: "Rating",
            cell: (row) => (
              <div className="flex flex-col gap-1">
                <Progress value={(row.overallRating / 5) * 100} className="h-1.5 w-32" />
                <span className="text-sm font-medium text-foreground tabular-nums">
                  {row.overallRating.toFixed(2)}
                </span>
              </div>
            ),
          },
          {
            header: "Rating band",
            cell: (row) => (
              <Badge className={bandClasses(row.ratingBand)}>{row.ratingBand}</Badge>
            ),
          },
        ]}
        actions={(row) => (
          <Link
            to={`/qa/reports/results/${row.id}?evaluationTypeId=${row.evaluationTypeId}` as string}
          >
            <Button variant="outline" size="sm">View</Button>
          </Link>
        )}
      />
      <div className="flex flex-col gap-2 rounded-b-xl border border-t-0 border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <span>{rows.length} result{rows.length === 1 ? "" : "s"}</span>
      </div>
    </div>
  );
}

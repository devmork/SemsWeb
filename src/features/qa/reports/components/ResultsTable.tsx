import { IconEye } from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { TablePagination } from "@/shared/components/TablePagination";
import type { PageMeta } from "@/shared/types/pagination";
import { Link } from "@tanstack/react-router";
import type { EvaluationResultsRow } from "@/features/qa/reports";
import { bandClasses } from "@/shared/lib/ratingBand";

interface ResultsTableProps {
  rows: EvaluationResultsRow[];
  isLoading: boolean;
  /** Pagination meta for the full (unpaged) result set. */
  meta: PageMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

function targetColumnHeader(evaluationTypeName: string): string {
  const name = evaluationTypeName.toLowerCase();
  if (name === "subject teacher") return "Teacher Name";
  if (name === "facility") return "Facility Name";
  return "Target";
}

export function ResultsTable({
  rows,
  isLoading,
  meta,
  onPageChange,
  onPageSizeChange,
}: ResultsTableProps) {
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
  // column heading mirrors that type, falling back to the generic "Target"
  // label when types are mixed.
  const firstType = rows[0]?.evaluationTypeName;
  const header =
    firstType !== undefined &&
    rows.every((row) => row.evaluationTypeName === firstType)
      ? targetColumnHeader(firstType)
      : "Target";

  return (
    <div className="flex flex-col gap-0">
      <ResponsiveTable
        ariaLabel="Evaluation results"
        minWidth="1240px"
        items={rows}
        rowKey={(row) => row.id}
        pagination={
          <TablePagination
            meta={meta}
            onPageChange={onPageChange}
            onPageSizeChange={onPageSizeChange}
          />
        }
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
                <Progress
                  value={(row.overallRating / 5) * 100}
                  className="h-1.5 w-32 [&_[data-slot=progress-indicator]]:bg-brand-accent [&_[data-slot=progress-track]]:bg-primary/10"
                />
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
        actions={(row) => {
          const search: Record<string, string> = {};
          if (row.schoolYear) search.schoolYear = row.schoolYear;
          if (row.semester != null) search.semester = String(row.semester);
          return (
            <Link
              to="/qa/reports/results/$targetId/$evaluationTypeId"
              params={{
                targetId: row.id.toString(),
                evaluationTypeId: row.evaluationTypeId.toString(),
              }}
              search={search}
            >
              <Button
                variant="ghost"
                size="sm"
                aria-label={`View evaluation for ${row.targetName}`}>
                <IconEye /> View
              </Button>
            </Link>
          );
        }}
      />
    </div>
  );
}

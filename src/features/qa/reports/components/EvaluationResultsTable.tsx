import { useState } from "react";
import type { ReactNode } from "react";
import { IconEye, IconInbox } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { TablePagination } from "@/shared/components/TablePagination";
import type { PageMeta } from "@/shared/types/pagination";
import { cn } from "@/shared/lib/utils";
import { EVALUATION_TYPE_LABELS } from "../constants";
import type { EvaluationResultRow, EvaluationStatus } from "../types";
import { EvaluationTeachersDialog } from "./EvaluationTeachersDialog";

interface EvaluationResultsTableProps {
  rows: EvaluationResultRow[];
  isLoading: boolean;
  /** Real school years for the View dialog's period filter. */
  schoolYears: string[];
  /** When given, View hands the row to the caller instead of opening the dialog. */
  onView?: (row: EvaluationResultRow) => void;
  /** Pagination meta for the full (unpaged) row set. */
  meta: PageMeta;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export function StatusPill({ status }: { status: EvaluationStatus }) {
  const done = status === "done";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap",
        done ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
      )}>
      <span
        className={cn("size-2 rounded-full", done ? "bg-success" : "bg-muted-foreground")}
        aria-hidden
      />
      {done ? "Done" : "Pending"}
    </span>
  );
}

function StateCard({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
      <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function EvaluationResultsTable({
  rows,
  isLoading,
  schoolYears,
  onView,
  meta,
  onPageChange,
  onPageSizeChange,
}: EvaluationResultsTableProps) {
  const [viewRow, setViewRow] = useState<EvaluationResultRow | null>(null);

  return (
    <>
      {isLoading ? (
        <div className="space-y-2 rounded-xl border border-border bg-card p-4 shadow-sm">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <StateCard
          icon={<IconInbox className="size-5" />}
          title="No students match these filters"
          description="Try adjusting or clearing filters to see more results."
        />
      ) : (
        <div className="flex flex-col gap-0">
          <ResponsiveTable
            ariaLabel="Evaluation results"
            minWidth="900px"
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
                header: "Student ID",
                primary: true,
                cell: (row) => <span className="font-medium text-foreground">{row.studentId}</span>,
              },
              { header: "Student Name", cell: (row) => row.studentName },
              {
                header: "Program Code",
                className: "max-w-[320px]",
                cell: (row) => <span className="block min-w-0 break-words text-muted-foreground">{row.programCode}</span>,
              },
              { header: "Stage & Term", cell: (row) => <span className="whitespace-nowrap text-muted-foreground">{row.stageAndTerm}</span> },
              {
                header: "Evaluation Type",
                cell: (row) => (
                  <span className="whitespace-nowrap text-muted-foreground">
                    {EVALUATION_TYPE_LABELS[row.evaluationType]}
                  </span>
                ),
              },
              { header: "Status", cell: (row) => <StatusPill status={row.status} /> },
              {
                header: "Action",
                className: "text-right",
                // View is always available — pending and done rows alike.
                cell: (row) => (
                  <div className="flex items-center justify-end">
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`View evaluations for ${row.studentName}`}
                      onClick={() =>
                        onView ? onView(row) : setViewRow(row)
                      }>
                      <IconEye /> View
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
      {/* Keyed by row so the dialog's period filters reset per opening. */}
      <EvaluationTeachersDialog
        key={viewRow ? viewRow.id : "closed"}
        open={viewRow !== null}
        onOpenChange={(open) => {
          if (!open) setViewRow(null);
        }}
        row={viewRow}
        schoolYears={schoolYears}
      />
    </>
  );
}

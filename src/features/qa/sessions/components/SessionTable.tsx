import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import type { Session } from "../types";
import { formatGradeLevels, sessionPhaseVariant } from "../types";
import { semesterLabel } from "@/shared/lib/semester";
import { IconEdit, IconTrash } from "@tabler/icons-react";

interface SessionTableProps {
  sessions: Session[];
  onEdit?: (session: Session) => void;
  onDelete?: (session: Session) => void;
  pagination?: ReactNode;
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime())
    ? "—"
    : parsed.toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
}

export function SessionTable({
  sessions,
  onEdit,
  onDelete,
  pagination,
}: SessionTableProps) {
  return (
    <ResponsiveTable
      ariaLabel="Evaluation sessions"
      minWidth="1080px"
      items={sessions}
      rowKey={(session) => session.id}
      pagination={pagination}
      columns={[
        {
          header: "Form",
          primary: true,
          cell: (session) => (
            <span className="font-medium text-foreground">
              {session.formTitle ?? "Untitled form"}
            </span>
          ),
        },
        {
          header: "Evaluation Type",
          cell: (session) => (
            <span className="text-muted-foreground">
              {session.evaluationTypeName ?? "—"}
            </span>
          ),
        },
        {
          header: "School year",
          cell: (session) => (
            <span className="text-muted-foreground">
              {session.schoolYear ?? "—"}
            </span>
          ),
        },
        {
          header: "Semester",
          cell: (session) => (
            <span className="text-muted-foreground">
              {semesterLabel(session.semester)}
            </span>
          ),
        },
        {
          header: "Year level",
          cell: (session) => (
            <span className="text-muted-foreground">
              {formatGradeLevels(session.yearLevels)}
            </span>
          ),
        },
        {
          header: "Opens",
          cell: (session) => (
            <span className="tabular-nums text-muted-foreground">
              {formatDate(session.opensAtUtc)}
            </span>
          ),
        },
        {
          header: "Closes",
          cell: (session) => (
            <span className="tabular-nums text-muted-foreground">
              {formatDate(session.closesAtUtc)}
            </span>
          ),
        },
        {
          header: "Phase",
          cell: (session) => (
            <Badge
              variant={sessionPhaseVariant(session.phase)}
              className={
                session.phase === "Ongoing"
                  ? "border-none bg-success/10 text-success hover:bg-success/20"
                  : session.phase === "Ended"
                    ? "border-none bg-muted text-muted-foreground"
                    : undefined
              }>
              {session.phase === "Ended" ? (
                <span
                  className="size-1.5 rounded-full bg-muted-foreground"
                  aria-hidden="true"
                />
              ) : null}
              {session.phase}
            </Badge>
          ),
        },
      ]}
      actions={(session) => (
        <>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Edit ${session.formTitle ?? "session"}`}
            onClick={() => onEdit?.(session)}>
            <IconEdit />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Delete ${session.formTitle ?? "session"}`}
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete?.(session)}>
            <IconTrash />
          </Button>
        </>
      )}
    />
  );
}

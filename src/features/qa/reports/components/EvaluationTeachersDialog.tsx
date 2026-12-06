import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { EvaluationResultRow } from "../types";
import { StatusPill } from "./EvaluationResultsTable";

interface EvaluationTeachersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The teacher row being viewed; null closes the dialog. */
  row: EvaluationResultRow | null;
}

/**
 * Read-only View dialog for a teacher tracking row: the student's assigned
 * teachers for the term, each with their per-teacher tracking status.
 * Deliberately nothing else — no ratings, no comment, no employee details.
 */
export function EvaluationTeachersDialog({
  open,
  onOpenChange,
  row,
}: EvaluationTeachersDialogProps) {
  const teachers = row?.teachers ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assigned Teachers</DialogTitle>
          <DialogDescription>
            Teachers assigned to{" "}
            <span className="font-medium text-foreground">
              {row?.studentName ?? "this student"}
            </span>{" "}
            for this evaluation.
          </DialogDescription>
        </DialogHeader>
        {teachers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No assigned teachers recorded.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {teachers.map((teacher) => (
              <li
                key={teacher.teacherId}
                className="flex items-center justify-between gap-4 rounded-lg border border-border px-3 py-2">
                <span className="min-w-0 break-words text-sm font-medium text-foreground">
                  {teacher.teacherName}
                </span>
                <StatusPill status={teacher.status} />
              </li>
            ))}
          </ul>
        )}
        <DialogFooter className="mt-6">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

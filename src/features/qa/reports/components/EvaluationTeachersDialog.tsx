import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { SEMESTERS } from "@/shared/lib/semester";
import type { EvaluationResultRow } from "../types";
import { StatusPill } from "./EvaluationResultsTable";

interface EvaluationTeachersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The student row being inspected; null closes the dialog. */
  row: EvaluationResultRow | null;
  /** Real school years for the period filter. */
  schoolYears: string[];
}

/**
 * Per-student evaluation dialog: the student's assigned teachers for the
 * selected school year and term, each with their per-teacher evaluation
 * status and submission time. The row tracks one session, so its teachers
 * show only for that session's period; picking a different school year or
 * term shows the empty state instead.
 */
export function EvaluationTeachersDialog({
  open,
  onOpenChange,
  row,
  schoolYears,
}: EvaluationTeachersDialogProps) {
  // Remounted per row by the parent table, so dialog-local period picks
  // start from the row's own school year / term on every opening.
  const [schoolYear, setSchoolYear] = useState(
    () => row?.schoolYear || schoolYears[0] || "",
  );
  const [term, setTerm] = useState(() => row?.semester ?? 1);

  const yearOptions = [...new Set([row?.schoolYear ?? "", ...schoolYears])].filter(
    Boolean,
  );

  const periodMatches =
    !row ||
    !row.schoolYear ||
    (schoolYear === row.schoolYear && term === row.semester);
  const teachers = periodMatches ? (row?.teachers ?? []) : [];

  const isFacility = row?.evaluationType === "facility";
  // The tracking API carries no facility payload today, so fall back to the
  // row's facility name (when provided) or its form title as the facility
  // this student evaluated, with the row's status and submission time.
  const facilities =
    isFacility && periodMatches && row
      ? (row.facilities?.length
          ? row.facilities
          : [
              {
                facilityName:
                  row.facilityName || row.formTitle || "Facility",
                status: row.status,
                submittedAt: row.submittedAt,
              },
            ])
      : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Evaluation Details</DialogTitle>
          <DialogDescription>
            <span className="font-medium text-foreground">
              {row ? `${row.studentName} (${row.studentId})` : "Student"}
            </span>{" "}
            —{" "}
            {isFacility
              ? "facility evaluated by this student."
              : "assigned teachers for this evaluation."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="student-eval-school-year"
              className="text-sm font-medium text-foreground">
              School Year
            </label>
            <Select
              value={schoolYear || null}
              onValueChange={(value) => setSchoolYear(value ?? "")}
              disabled={yearOptions.length === 0}>
              <SelectTrigger id="student-eval-school-year" className="w-full">
                <SelectValue
                  placeholder={
                    yearOptions.length === 0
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
                {yearOptions.map((year) => (
                  <SelectItem key={year} value={year}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="student-eval-term"
              className="text-sm font-medium text-foreground">
              Term
            </label>
            <Select
              value={String(term)}
              onValueChange={(value) => setTerm(value ? Number(value) : 1)}>
              <SelectTrigger id="student-eval-term" className="w-full">
                <SelectValue>
                  {(value) =>
                    SEMESTERS.find((s) => String(s.value) === String(value))
                      ?.label ?? "Select term"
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
          </div>
        </div>

        {isFacility && facilities.length > 0 ? (
          <ResponsiveTable
            ariaLabel="Evaluated facilities"
            minWidth="560px"
            items={facilities}
            rowKey={(facility) => facility.facilityId ?? facility.facilityName}
            columns={[
              {
                header: "Facility Name",
                primary: true,
                cell: (facility) => (
                  <span className="font-medium text-foreground">
                    {facility.facilityName}
                  </span>
                ),
              },
              {
                header: "Evaluation Status",
                cell: (facility) => <StatusPill status={facility.status} />,
              },
              {
                header: "Submitted At",
                cell: (facility) => (
                  <span className="text-muted-foreground">
                    {facility.submittedAt ?? "—"}
                  </span>
                ),
              },
            ]}
          />
        ) : teachers.length === 0 ? (
          <p className="rounded-xl border border-border px-4 py-10 text-center text-sm text-muted-foreground">
            {!periodMatches
              ? "No evaluations recorded for this school year and term."
              : isFacility
                ? "No facility evaluation details recorded for this student."
                : "No assigned teachers recorded."}
          </p>
        ) : (
          <ResponsiveTable
            ariaLabel="Assigned teachers"
            minWidth="560px"
            items={teachers}
            rowKey={(teacher) => teacher.teacherId}
            columns={[
              {
                header: "Teacher ID",
                cell: (teacher) => (
                  <span className="font-medium text-foreground">
                    {teacher.teacherId}
                  </span>
                ),
              },
              {
                header: "Teacher Name",
                primary: true,
                cell: (teacher) => teacher.teacherName,
              },
              {
                header: "Evaluation Status",
                cell: (teacher) => <StatusPill status={teacher.status} />,
              },
              {
                header: "Submitted At",
                cell: (teacher) => (
                  <span className="text-muted-foreground">
                    {teacher.submittedAt ?? "—"}
                  </span>
                ),
              },
            ]}
          />
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

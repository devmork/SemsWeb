import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { useCreateStudent } from "../hooks/useCreateStudent";
import { useResendStudentSetup } from "../hooks/useResendStudentSetup";
import type { StudentRow } from "../types";

function StatusPill({ status }: { status: string }) {
  const isActive = status.toLowerCase() === "active" || status.toLowerCase() === "enrolled";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isActive ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"
      }`}>
      <span
        className={`size-1.5 rounded-full ${isActive ? "bg-success" : "bg-muted-foreground"}`}
        aria-hidden
      />
      {status || "Unknown"}
    </span>
  );
}

function AccountCell({ row }: { row: StudentRow }) {
  return (
    <Badge
      variant={row.hasAccount ? "secondary" : "outline"}
      className="text-xs">
      {row.hasAccount ? "Registered" : "Not registered"}
    </Badge>
  );
}

interface StudentTableProps {
  students: StudentRow[];
  pagination?: ReactNode;
  /** Student ids ticked for bulk registration (not-registered rows only). */
  selectedIds?: Set<number>;
  onToggleSelect?: (row: StudentRow) => void;
  onToggleSelectAll?: (checked: boolean) => void;
}

export function StudentTable({
  students,
  pagination,
  selectedIds = new Set(),
  onToggleSelect,
  onToggleSelectAll,
}: StudentTableProps) {
  const selectable = students.filter((row) => !row.hasAccount);
  const allSelected =
    selectable.length > 0 && selectable.every((row) => selectedIds.has(row.studentId));
  const createStudent = useCreateStudent();
  const resendSetup = useResendStudentSetup();
  const [submitting, setSubmitting] = useState<Set<number>>(new Set());
  const isSubmitting = (id: number) => submitting.has(id);

  const columns = [
    {
      header: (
        <Checkbox
          aria-label="Select all students on this page for registration"
          checked={allSelected}
          disabled={selectable.length === 0}
          onCheckedChange={(checked) => onToggleSelectAll?.(checked === true)}
        />
      ),
      cell: (row: StudentRow) => (
        <Checkbox
          aria-label={`Select ${row.fullName || row.idNumber} for registration`}
          checked={selectedIds.has(row.studentId)}
          disabled={row.hasAccount}
          onCheckedChange={() => onToggleSelect?.(row)}
        />
      ),
    },
    {
      header: "Student",
      primary: true,
      cell: (row: StudentRow) => (
        <span className="flex min-w-0 items-center gap-3">
          <span className="min-w-0 break-words font-medium text-foreground">
            {row.fullName || row.idNumber}
          </span>
        </span>
      ),
    },
    {
      header: "ID number",
      cell: (row: StudentRow) => (
        <span className="break-all text-muted-foreground">{row.idNumber}</span>
      ),
    },
    {
      header: "Email",
      cell: (row: StudentRow) => (
        <span className="min-w-0 break-all text-muted-foreground">{row.email ?? "—"}</span>
      ),
    },
    {
      header: "Program",
      cell: (row: StudentRow) => (
        <span className="min-w-0 break-all text-muted-foreground">
          {row.course ?? "—"}{row.strand ? ` / ${row.strand}` : ""}
        </span>
      ),
    },
    {
      header: "Year level",
      cell: (row: StudentRow) => <span className="text-muted-foreground">{row.yearLevel}</span>,
    },
    {
      header: "Status",
      cell: (row: StudentRow) => <StatusPill status={row.status} />,
    },
    {
      header: "Account",
      cell: (row: StudentRow) => <AccountCell row={row} />,
    },
  ];

  const handleCreateAccount = async (row: StudentRow) => {
    setSubmitting((prev) => new Set([...prev, row.studentId]));
    try {
      const result = await createStudent.mutateAsync(row.studentId);
      if (result.emailAccepted) toast.success(`Account created; setup email accepted by provider for ${row.fullName || row.idNumber}`);
      else toast.error(result.message);
    } catch (error) {
      const err = error as { response?: { data?: { title?: string; message?: string } }; message?: string } | undefined;
      const message =
        err?.response?.data?.title ??
        err?.response?.data?.message ??
        err?.message ??
        "Could not create the account.";
      toast.error(message);
    } finally {
      setSubmitting((prev) => {
        const next = new Set(prev);
        next.delete(row.studentId);
        return next;
      });
    }
  };

  const handleResendSetup = async (row: StudentRow) => {
    setSubmitting((prev) => new Set([...prev, row.studentId]));
    try {
      const result = await resendSetup.mutateAsync(row.studentId);
      if (result.emailAccepted) toast.success(`Setup email accepted by provider for ${row.email ?? "the student's registered email"}`);
      else toast.error(result.message);
    } catch (error) {
      const err = error as { response?: { data?: { title?: string; detail?: string } }; message?: string } | undefined;
      toast.error(err?.response?.data?.detail ?? err?.response?.data?.title ?? err?.message ?? "Could not resend setup instructions.");
    } finally {
      setSubmitting((prev) => {
        const next = new Set(prev);
        next.delete(row.studentId);
        return next;
      });
    }
  };

  return (
    <ResponsiveTable
      ariaLabel="Student roster"
      items={students}
      rowKey={(row) => row.studentId}
      columns={columns}
      minWidth="1120px"
      actionsHeader="Action"
      pagination={pagination}
      actions={(row) => (
        <div className="flex items-center gap-1">
          {!row.hasAccount ? (
            <Button
              size="sm"
              disabled={isSubmitting(row.studentId)}
              onClick={(e) => {
                e.stopPropagation();
                void handleCreateAccount(row);
              }}>
              Register
            </Button>
          ) : !row.hasPassword ? (
            <Button
              size="sm"
              variant="outline"
              disabled={isSubmitting(row.studentId)}
              onClick={(e) => {
                e.stopPropagation();
                void handleResendSetup(row);
              }}>
              Re-invite
            </Button>
          ) : null}
        </div>
      )}
    />
  );
}

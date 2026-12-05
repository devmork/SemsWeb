import { useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { studentService, studentsQueryKey } from "../index";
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
}

export function StudentTable({ students, pagination }: StudentTableProps) {
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState<Set<number>>(new Set());
  const isSubmitting = (id: number) => submitting.has(id);

  const columns = [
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
      await studentService.createStudent(row.studentId, {
        email: row.email ?? "",
        firstName: row.firstName ?? "",
        lastName: row.lastName ?? "",
      });
      toast.success(`Account created for ${row.fullName || row.idNumber}`);
      // Refresh so the row flips to Registered and the button disables.
      await queryClient.invalidateQueries({ queryKey: studentsQueryKey });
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

  const handleResetPassword = async (row: StudentRow) => {
    const confirmed = window.confirm(
      `Reset the password for ${row.fullName || row.idNumber} back to the Default password?`,
    );
    if (!confirmed) return;

    setSubmitting((prev) => new Set([...prev, row.studentId]));
    try {
      await studentService.resetPassword(row.studentId);
      toast.success(`Password reset for ${row.fullName || row.idNumber}`);
      // Refresh so the row state stays consistent (still Registered).
      await queryClient.invalidateQueries({ queryKey: studentsQueryKey });
    } catch (error) {
      const err = error as { response?: { data?: { title?: string; message?: string } }; message?: string } | undefined;
      const message =
        err?.response?.data?.title ??
        err?.response?.data?.message ??
        err?.message ??
        "Could not reset the password.";
      toast.error(message);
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
      minWidth="900px"
      pagination={pagination}
      actions={(row) => (
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            disabled={row.hasAccount || isSubmitting(row.studentId)}
            onClick={(e) => {
              e.stopPropagation();
              void handleCreateAccount(row);
            }}>
            {row.hasAccount ? "Registered" : "Create account"}
          </Button>
          {row.hasAccount && (
            <Button
              size="sm"
              variant="outline"
              disabled={isSubmitting(row.studentId)}
              onClick={(e) => {
                e.stopPropagation();
                void handleResetPassword(row);
              }}>
              Reset password
            </Button>
          )}
        </div>
      )}
    />
  );
}

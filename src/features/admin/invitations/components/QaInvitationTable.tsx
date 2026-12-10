import type { ReactNode } from "react";
import { Ban, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { useResendQaInvitation } from "../hooks/useResendQaInvitation";
import { useRevokeQaInvitation } from "../hooks/useRevokeQaInvitation";
import { problemTitleOf } from "../services/qaInvitationService";
import type { QaInvitationRow } from "../types";
import { QaInvitationStatusBadge } from "./QaInvitationStatusBadge";

function ExpiresCell({ row }: { row: QaInvitationRow }) {
  if (row.status !== "pending") return <span className="text-muted-foreground">—</span>;
  const expires = new Date(row.expiresAtUtc);
  if (Number.isNaN(expires.getTime())) return <span className="text-muted-foreground">—</span>;
  const formatted = new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(expires);
  const daysLeft = Math.ceil((expires.getTime() - Date.now()) / 86_400_000);
  return (
    <span className="text-muted-foreground">
      {formatted}
      {daysLeft > 0 ? ` · ${daysLeft}d left` : ""}
    </span>
  );
}

interface QaInvitationTableProps {
  invitations: QaInvitationRow[];
  pagination?: ReactNode;
}

export function QaInvitationTable({ invitations, pagination }: QaInvitationTableProps) {
  const resendMutation = useResendQaInvitation();
  const revokeMutation = useRevokeQaInvitation();
  const isSubmitting = (id: number) =>
    (resendMutation.isPending && resendMutation.variables === id) ||
    (revokeMutation.isPending && revokeMutation.variables === id);

  const columns = [
    {
      header: "Email",
      primary: true,
      cell: (row: QaInvitationRow) => (
        <span className="min-w-0 break-words font-medium text-foreground">{row.email}</span>
      ),
    },
    {
      header: "Status",
      cell: (row: QaInvitationRow) => <QaInvitationStatusBadge status={row.status} />,
    },
    {
      header: "Expires",
      cell: (row: QaInvitationRow) => <ExpiresCell row={row} />,
    },
    {
      header: "Invited by",
      cell: (row: QaInvitationRow) => (
        <span className="text-muted-foreground">{row.invitedByEmail ?? "—"}</span>
      ),
    },
  ];

  const handleResend = async (row: QaInvitationRow) => {
    try {
      await resendMutation.mutateAsync(row.id);
      toast.success(`Invitation resent to ${row.email}`);
    } catch (err) {
      toast.error(problemTitleOf(err, "Could not resend the invitation."));
    }
  };

  const handleRevoke = async (row: QaInvitationRow) => {
    try {
      await revokeMutation.mutateAsync(row.id);
      toast.success(`Invitation revoked for ${row.email}`);
    } catch (err) {
      toast.error(problemTitleOf(err, "Could not revoke the invitation."));
    }
  };

  return (
    <ResponsiveTable
      ariaLabel="QA invitations"
      items={invitations}
      rowKey={(row) => row.id}
      columns={columns}
      minWidth="720px"
      pagination={pagination}
      actions={(row) => (
        <div className="flex items-center gap-1">
          {row.status === "pending" && (
            <Button
              variant="ghost"
              size="sm"
              disabled={isSubmitting(row.id)}
              onClick={(e) => {
                e.stopPropagation();
                void handleRevoke(row);
              }}>
              <Ban className="size-3.5" /> Revoke
            </Button>
          )}
          {(row.status === "expired" || row.status === "revoked") && (
            <Button
              variant="ghost"
              size="sm"
              disabled={isSubmitting(row.id)}
              onClick={(e) => {
                e.stopPropagation();
                void handleResend(row);
              }}>
              <RotateCcw className="size-3.5" /> Resend
            </Button>
          )}
        </div>
      )}
    />
  );
}

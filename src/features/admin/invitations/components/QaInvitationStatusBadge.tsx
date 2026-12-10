import { Badge } from "@/components/ui/badge";
import type { QaInvitationStatus } from "../types";

export function QaInvitationStatusBadge({ status }: { status: QaInvitationStatus }) {
  switch (status) {
    case "pending":
      return <Badge variant="secondary">Pending</Badge>;
    case "accepted":
      return <Badge>Accepted · now QA</Badge>;
    case "expired":
      return <Badge variant="outline">Expired</Badge>;
    case "revoked":
      return <Badge variant="destructive">Revoked</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

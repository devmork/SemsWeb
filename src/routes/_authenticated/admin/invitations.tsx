import { QaInvitationManagement } from "@/features/admin/invitations";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/invitations")({
  component: QaInvitationManagement,
});

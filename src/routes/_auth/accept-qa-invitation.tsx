/* eslint-disable react-refresh/only-export-components */
import { createFileRoute } from "@tanstack/react-router";
import {
  AcceptQaInvitationCard,
  type AcceptQaInvitationSearch,
} from "@/features/auth";

function AcceptQaInvitationComponent() {
  const { token, error } = Route.useSearch();
  return (
    <AcceptQaInvitationCard token={token} errorCode={error ?? undefined} />
  );
}

export const Route = createFileRoute("/_auth/accept-qa-invitation")({
  validateSearch: (search: Record<string, unknown>): AcceptQaInvitationSearch => ({
    token: typeof search.token === "string" ? search.token : undefined,
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  component: AcceptQaInvitationComponent,
});

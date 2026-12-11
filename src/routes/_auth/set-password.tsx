/* eslint-disable react-refresh/only-export-components */
import { createFileRoute } from "@tanstack/react-router";
import { SetStudentPasswordCard } from "@/features/auth";

function SetPasswordPage() {
  const { token } = Route.useSearch();
  return <SetStudentPasswordCard token={token} />;
}

export const Route = createFileRoute("/_auth/set-password")({
  validateSearch: (search: Record<string, unknown>) => ({
    token: typeof search.token === "string" ? search.token : undefined,
  }),
  component: SetPasswordPage,
});

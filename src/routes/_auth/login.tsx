/* eslint-disable react-refresh/only-export-components */
import { createFileRoute } from "@tanstack/react-router";
import { LoginCard, type LoginSearch, redirectIfAuthenticated } from "@/features/auth";

function LoginComponent() {
  const { error } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <LoginCard
      errorCode={error ?? undefined}
      onErrorDismiss={() =>
        navigate({ search: { error: undefined }, replace: true })
      }
    />
  );
}

export const Route = createFileRoute("/_auth/login")({
  validateSearch: (search: Record<string, unknown>): LoginSearch => ({
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  beforeLoad: redirectIfAuthenticated,
  component: LoginComponent,
});

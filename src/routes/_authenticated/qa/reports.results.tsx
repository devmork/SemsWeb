import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/qa/reports/results")({
  component: () => <Outlet />,
});

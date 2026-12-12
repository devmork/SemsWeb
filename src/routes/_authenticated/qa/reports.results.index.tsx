import { createFileRoute } from "@tanstack/react-router";
import { EvaluationResults } from "@/features/qa/reports";

export const Route = createFileRoute("/_authenticated/qa/reports/results/")({
  component: EvaluationResults,
});

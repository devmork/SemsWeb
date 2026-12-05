import { createFileRoute } from "@tanstack/react-router";
import { EvaluationResults } from "@/features/qa/results";

export const Route = createFileRoute("/_authenticated/qa/results")({
  component: EvaluationResults,
});

import { createFileRoute } from "@tanstack/react-router";
import { TrackEvaluation } from "@/features/qa/track";

export const Route = createFileRoute("/_authenticated/qa/reports/track")({
  component: TrackEvaluation,
});

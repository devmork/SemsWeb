import { createFileRoute } from "@tanstack/react-router";
import { EvaluationResultsDetail } from "@/features/qa/reports";

export const Route = createFileRoute("/_authenticated/qa/reports/results/$targetId/$evaluationTypeId")({
  component: function ResultsRoute() {
    const { targetId, evaluationTypeId } = Route.useParams();
    return (
      <EvaluationResultsDetail
        targetId={Number(targetId)}
        evaluationTypeId={Number(evaluationTypeId)}
      />
    );
  },
});

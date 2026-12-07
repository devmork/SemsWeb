/* eslint-disable react-hooks/rules-of-hooks */
import { createFileRoute } from "@tanstack/react-router";
import { EvaluationResultsDetail } from "@/features/qa/reports";

export const Route = createFileRoute("/_authenticated/qa/reports/results/$targetId")({
  validateSearch: (search: Record<string, unknown>) => ({
    evaluationTypeId:
      typeof search.evaluationTypeId === "string" ? search.evaluationTypeId : undefined,
  }),
  component: () => {
    const { targetId } = Route.useParams();
    const { evaluationTypeId } = Route.useSearch();
    return (
      <EvaluationResultsDetail
        targetId={Number(targetId)}
        evaluationTypeId={evaluationTypeId ? Number(evaluationTypeId) : 0}
      />
    );
  },
});

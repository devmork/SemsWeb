import { createFileRoute, useSearch } from "@tanstack/react-router";
import { EvaluationResultsDetail } from "@/features/qa/reports";

export const Route = createFileRoute("/_authenticated/qa/reports/results/$targetId/$evaluationTypeId")({
  component: function ResultsRoute() {
    const { targetId, evaluationTypeId } = Route.useParams();
    const search = useSearch({
      from: "/_authenticated/qa/reports/results/$targetId/$evaluationTypeId",
    }) as { schoolYear?: string; semester?: string };
    return (
      <EvaluationResultsDetail
        targetId={Number(targetId)}
        evaluationTypeId={Number(evaluationTypeId)}
        schoolYear={search.schoolYear ?? undefined}
        semester={search.semester != null ? Number(search.semester) : undefined}
      />
    );
  },
});

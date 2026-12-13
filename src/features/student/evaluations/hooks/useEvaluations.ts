import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { evaluationService } from "../services/evaluationService";
import type {
  EvaluationDetail,
  EvaluationKind,
  SubmitEvaluationInput,
} from "../types";

export const evaluationKeys = {
  all: ["student", "evaluations"] as const,
  types: () => [...evaluationKeys.all, "types"] as const,
  session: (sessionId: number) => [...evaluationKeys.all, "session", sessionId] as const,
};

export function useStudentEvaluations(enabled = true) {
  return useQuery({
    queryKey: evaluationKeys.all,
    queryFn: evaluationService.getStudentEvaluations,
    enabled,
  });
}

/** Evaluation type names for the unified list's type filter. */
export function useEvaluationTypes() {
  return useQuery({
    queryKey: evaluationKeys.types(),
    queryFn: async () => {
      // Reuse the evaluations list to derive type names; no separate endpoint.
      const evaluations = await evaluationService.getStudentEvaluations();
      const typeMap = new Map<number | null, string>();
      for (const e of evaluations) {
        if (e.evaluationTypeId == null) continue;
        if (typeMap.has(e.evaluationTypeId)) continue;
        typeMap.set(
          e.evaluationTypeId,
          e.type === "facility" ? "Facility" : "Teacher",
        );
      }
      return Array.from(typeMap.entries()).map(([evaluationTypeId, evaluationTypeName]) => ({
        evaluationTypeId,
        evaluationTypeName,
      }));
    },
    enabled: true,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Composes an evaluation with its form content.
 * Both teacher and facility evaluations carry a sessionId, so form content is
 * loaded directly from /api/student-evaluations/{sessionId}/form.
 */
export function useEvaluationDetail(id: number, type: EvaluationKind, sessionId?: number) {
  const evaluations = useStudentEvaluations(type !== undefined);

  const evaluation = useMemo(() => {
    if (!evaluations.data) return null;
    return evaluations.data.find((e) => e.id === id && e.type === type);
  }, [evaluations.data, id, type]);

  // The list DTO carries the session id; the search param is only a fallback.
  // Depending on the param alone left the form disabled whenever a card
  // forgot to pass it.
  const effectiveSessionId = evaluation?.sessionId ?? sessionId ?? null;

  const form = useQuery({
    queryKey: evaluationKeys.session(effectiveSessionId ?? 0),
    queryFn: () => evaluationService.getEvaluationForm(effectiveSessionId!),
    enabled: effectiveSessionId != null && evaluation != null,
  });

  const data = useMemo<EvaluationDetail | null>(() => {
    if (!evaluation) return null;
    return {
      id: evaluation.id,
      type: evaluation.type,
      title: evaluation.title,
      targetName: evaluation.targetName ?? "",
      targetSubtitle: evaluation.targetSubtitle ?? "",
      dueDate: form.data?.closesAtUtc ?? null,
      schoolYear: evaluation.schoolYear,
      term: evaluation.term,
      evaluationTypeId: evaluation.evaluationTypeId ?? null,
      formId: evaluation.formId,
      evaluationSessionId: evaluation.sessionId,
      teacherId: evaluation.teacherId,
      subjectOfferingId: evaluation.subjectOfferingId,
      formDescription: form.data?.formDescription ?? null,
      categories: form.data?.categories ?? [],
    };
  }, [evaluation, form.data]);

  const isPending =
    evaluations.isPending ||
    (evaluation != null && effectiveSessionId != null && form.isPending);

  const isError = evaluations.isError || form.isError;

  return { data, isPending, isError };
}

export function useSubmitEvaluation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, input }: { sessionId: number; input: SubmitEvaluationInput }) => {
      return evaluationService.submitEvaluation(sessionId, input);
    },
    onSuccess: () => {
      // Refresh the list so the "Start Evaluation" button flips to "Submitted".
      queryClient.invalidateQueries({ queryKey: evaluationKeys.all });
    },
  });
}

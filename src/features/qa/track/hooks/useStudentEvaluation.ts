import { useQueries } from "@tanstack/react-query";
import {
  formCategoryKeys,
  formCategoryService,
  formQuestionKeys,
  formQuestionService,
  useFormCategories,
  useFormQuestionsForCategories,
} from "@/features/qa/forms";
import { sessionKeys, sessionService, useSession } from "@/features/qa/sessions";
import {
  EVALUATION_TYPE_LABELS,
  type EvaluationResultRow,
} from "@/features/qa/reports";
import type {
  StudentEvaluationCategory,
  StudentEvaluationData,
  StudentEvaluationTarget,
} from "../types";

/** Row id is the composite "{StudentIdNumber}:{SessionId}". */
function sessionIdOf(row: EvaluationResultRow): number {
  const parsed = Number(row.id.split(":")[1] ?? "");
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/** Teachers exist only for the row's own period, as in the old dialog. */
export function matchesPeriod(
  data: StudentEvaluationData,
  schoolYear: string,
  semester: number,
): boolean {
  return schoolYear === data.schoolYear && semester === data.semester;
}

/**
 * Answered count + overall rating for one target within one category.
 * The overall rating is the mean of the student's ratings on the
 * category's answered questions (null when nothing was answered).
 */
export function categoryStats(
  target: StudentEvaluationTarget,
  category: StudentEvaluationCategory,
): { answered: number; total: number; average: number | null } {
  const ratings = category.questions
    .map((question) => target.answers[question.questionId] ?? null)
    .filter((rating): rating is number => rating !== null);
  return {
    answered: ratings.length,
    total: category.questions.length,
    average:
      ratings.length === 0
        ? null
        : ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length,
  };
}

/** Whether a target carries any written feedback worth a tab badge. */
export function hasFeedbackText(
  target: StudentEvaluationTarget,
  isFacility: boolean,
): boolean {
  return isFacility
    ? Boolean(target.comment)
    : Boolean(target.strengthNote || target.recommendationNote);
}

/** Joins a target's rating list into the per-questionId lookup the view uses. */
function answersByQuestion(
  answers: { formQuestionId: number; rateValue: number }[] | undefined,
): Record<number, number | null> {
  return Object.fromEntries(
    (answers ?? []).map((answer) => [answer.formQuestionId, answer.rateValue]),
  );
}

/**
 * View model for the per-student evaluation detail. Categories/questions
 * load live from the session's form (session -> formId -> categories ->
 * questions); per-student ratings come from the tracking row's payload.
 *
 * A grouped row aggregates every session the student evaluated under
 * one eval type in the period, and those sessions may run different
 * forms. So each target additionally loads its own session -> form ->
 * categories -> questions chain (deduplicated per distinct session)
 * and carries the result on the target, grouped by form in the view.
 * The row session's categories stay on `data.categories` as the
 * shared/fallback set.
 *
 * A failed session never resolves a formId, so `isLoading` is forced off
 * when any query errors — otherwise the disabled categories query stays
 * pending forever and masks the error.
 */
export function useStudentEvaluation(
  row: EvaluationResultRow,
  schoolYears: string[],
): { data: StudentEvaluationData; isLoading: boolean; isError: boolean } {
  const sessionQuery = useSession(sessionIdOf(row));
  const formId = sessionQuery.data?.formId ?? 0;
  const categoriesQuery = useFormCategories(formId);
  const serverCategories = categoriesQuery.data ?? [];
  const questionResults = useFormQuestionsForCategories(
    formId,
    serverCategories,
  );
  const questionsReady = questionResults.every((result) => !result.isPending);

  const isFacility = row.evaluationType === "facility";

  // Per-target form chains: each target's session (a facility's id is
  // its session id; a teacher entry carries its row's session id) resolves
  // session -> formId -> categories -> questions independently, deduped
  // per distinct session so targets sharing a form load it once.
  const rawTargetSessionIds: number[] = isFacility
    ? (row.facilities ?? []).map(
        (facility) => facility.facilityId ?? sessionIdOf(row),
      )
    : (row.teachers ?? []).map(
        (teacher) => teacher.sessionId ?? sessionIdOf(row),
      );
  const distinctSessionIds = [...new Set(rawTargetSessionIds)];
  const sessionIndexOfTarget = rawTargetSessionIds.map((sessionId) =>
    distinctSessionIds.indexOf(sessionId),
  );
  const targetSessionResults = useQueries({
    queries: distinctSessionIds.map((sessionId) => ({
      queryKey: sessionKeys.detail(sessionId),
      queryFn: () => sessionService.getSession(sessionId),
      enabled: sessionId > 0,
    })),
  });
  const targetFormIds = targetSessionResults.map(
    (result) => result.data?.formId ?? 0,
  );
  const targetCategoryResults = useQueries({
    queries: targetFormIds.map((targetFormId) => ({
      queryKey: formCategoryKeys.list(targetFormId),
      queryFn: () => formCategoryService.getFormCategories(targetFormId),
      enabled: targetFormId > 0,
    })),
  });
  const targetQuestionRefs: {
    sessionIndex: number;
    categoryIndex: number;
    formId: number;
    categoryId: number;
  }[] = [];
  targetCategoryResults.forEach((result, sessionIndex) => {
    (result.data ?? []).forEach((category, categoryIndex) => {
      targetQuestionRefs.push({
        sessionIndex,
        categoryIndex,
        formId: targetFormIds[sessionIndex] ?? 0,
        categoryId: category.formCategoryId,
      });
    });
  });
  const targetQuestionResults = useQueries({
    queries: targetQuestionRefs.map((ref) => ({
      queryKey: formQuestionKeys.list(ref.formId, ref.categoryId),
      queryFn: () => formQuestionService.getQuestions(ref.formId, ref.categoryId),
      enabled: ref.formId > 0 && ref.categoryId > 0,
    })),
  });
  const categoriesBySession: StudentEvaluationCategory[][] =
    distinctSessionIds.map((_, sessionIndex) =>
      (targetCategoryResults[sessionIndex]?.data ?? []).map(
        (category, categoryIndex) => {
          const questionIndex = targetQuestionRefs.findIndex(
            (ref) =>
              ref.sessionIndex === sessionIndex &&
              ref.categoryIndex === categoryIndex,
          );
          return {
            categoryId: category.formCategoryId,
            name: category.formCategoryName,
            weight: category.formCategoryRate,
            questions: (
              (questionIndex >= 0
                ? targetQuestionResults[questionIndex]?.data
                : undefined) ?? []
            ).map((question) => ({
              questionId: question.formQuestionId,
              text: question.formQuestionName,
            })),
          };
        },
      ),
    );
  const formTitleBySession = targetSessionResults.map(
    (result) => result.data?.formTitle ?? null,
  );
  const targetCategories: StudentEvaluationCategory[][] =
    rawTargetSessionIds.map(
      (_, targetIndex) =>
        categoriesBySession[sessionIndexOfTarget[targetIndex] ?? -1] ?? [],
    );
  const targetFormTitle = (targetIndex: number, fallback: string): string =>
    formTitleBySession[sessionIndexOfTarget[targetIndex] ?? -1] ?? fallback;

  const sharedCategories: StudentEvaluationCategory[] = serverCategories.map(
    (category, index) => ({
      categoryId: category.formCategoryId,
      name: category.formCategoryName,
      weight: category.formCategoryRate,
      questions: (questionResults[index]?.data ?? []).map((question) => ({
        questionId: question.formQuestionId,
        text: question.formQuestionName,
      })),
    }),
  );

  // A merged row can carry the same teacher under several sessions (and
  // thus several forms), so target ids must stay unique per row: repeats
  // fall back to a synthetic negative id, as facility fallbacks already do.
  const usedTargetIds = new Set<number>();
  const uniqueTargetId = (preferred: number, index: number): number => {
    const id = usedTargetIds.has(preferred) ? -(index + 1) : preferred;
    usedTargetIds.add(id);
    return id;
  };

  const data: StudentEvaluationData = {
    studentId: row.studentId,
    studentName: row.studentName,
    formTitle: sessionQuery.data?.formTitle ?? row.formTitle,
    evaluationType: EVALUATION_TYPE_LABELS[row.evaluationType],
    schoolYear: row.schoolYear,
    schoolYears: [...new Set([row.schoolYear, ...schoolYears])].filter(
      Boolean,
    ),
    semester: row.semester,
    categories: sharedCategories,
    targets: isFacility
      ? (row.facilities ?? []).map((facility, index) => ({
          targetId: uniqueTargetId(facility.facilityId ?? -(index + 1), index),
          name: facility.facilityName,
          formTitle: targetFormTitle(index, facility.facilityName),
          subtitle: "Facility",
          status: facility.status,
          submittedAt: facility.submittedAt ?? null,
          answers: answersByQuestion(facility.answers),
          strengthNote: null,
          recommendationNote: null,
          comment: facility.comment ?? null,
          categories: targetCategories[index] ?? [],
        }))
      : (row.teachers ?? []).map((teacher, index) => ({
          targetId: uniqueTargetId(teacher.teacherId, index),
          name: teacher.teacherName,
          formTitle: targetFormTitle(index, row.formTitle),
          subtitle: "",
          status: teacher.status,
          submittedAt: teacher.submittedAt ?? null,
          answers: answersByQuestion(teacher.answers),
          strengthNote: teacher.strengthNote ?? null,
          recommendationNote: teacher.recommendationNote ?? null,
          comment: null,
          categories: targetCategories[index] ?? sharedCategories,
        })),
  };

  const isError =
    sessionQuery.isError ||
    categoriesQuery.isError ||
    questionResults.some((result) => result.isError) ||
    targetSessionResults.some((result) => result.isError) ||
    targetCategoryResults.some((result) => result.isError) ||
    targetQuestionResults.some((result) => result.isError);
  const isLoading =
    !isError &&
    (sessionQuery.isPending ||
      categoriesQuery.isPending ||
      !questionsReady ||
      targetSessionResults.some((result) => result.isPending) ||
      targetCategoryResults.some((result) => result.isPending) ||
      targetQuestionResults.some((result) => result.isPending));

  return { data, isLoading, isError };
}

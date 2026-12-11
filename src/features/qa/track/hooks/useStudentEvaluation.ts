import {
  useFormCategories,
  useFormQuestionsForCategories,
} from "@/features/qa/forms";
import { useSession } from "@/features/qa/sessions";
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
    categories: serverCategories.map((category, index) => ({
      categoryId: category.formCategoryId,
      name: category.formCategoryName,
      weight: category.formCategoryRate,
      questions: (questionResults[index]?.data ?? []).map((question) => ({
        questionId: question.formQuestionId,
        text: question.formQuestionName,
      })),
    })),
    targets: isFacility
      ? (row.facilities ?? []).map((facility, index) => ({
          targetId: facility.facilityId ?? -(index + 1),
          name: facility.facilityName,
          subtitle: "Facility",
          status: facility.status,
          submittedAt: facility.submittedAt ?? null,
          answers: answersByQuestion(facility.answers),
          strengthNote: null,
          recommendationNote: null,
          comment: facility.comment ?? null,
        }))
      : (row.teachers ?? []).map((teacher) => ({
          targetId: teacher.teacherId,
          name: teacher.teacherName,
          subtitle: "",
          status: teacher.status,
          submittedAt: teacher.submittedAt ?? null,
          answers: answersByQuestion(teacher.answers),
          strengthNote: teacher.strengthNote ?? null,
          recommendationNote: teacher.recommendationNote ?? null,
          comment: null,
        })),
  };

  const isError =
    sessionQuery.isError ||
    categoriesQuery.isError ||
    questionResults.some((result) => result.isError);
  const isLoading =
    !isError &&
    (sessionQuery.isPending || categoriesQuery.isPending || !questionsReady);

  return { data, isLoading, isError };
}

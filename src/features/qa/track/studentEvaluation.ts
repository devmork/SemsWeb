import type {
  StudentEvaluationCategory,
  StudentEvaluationData,
  StudentEvaluationTarget,
} from "./types";

export const CARD_CLASS =
  "min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm";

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

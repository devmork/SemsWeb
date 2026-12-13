import { useMemo, useState } from "react";
import { useParams, useSearch, useNavigate, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Loader2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Rating } from "./Rating";
import { useSubmitEvaluation, useEvaluationDetail } from "../hooks/useEvaluations";
import { semesterLabel } from "@/shared/lib/semester";
import { Progress } from "@/components/ui/progress";
import type { SubmitEvaluationInput } from "../types";

/** Matches the 2000-char Submission text columns enforced server-side. */
const NOTE_MAX_LENGTH = 2000;

const TEXTAREA_CLASS =
  "w-full min-w-0 resize-y rounded-md border border-input bg-transparent px-2.5 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

export function EvaluationTakingView() {
  const { evaluateId } = useParams({
    from: "/_authenticated/student/evaluate/$evaluateId",
  });
  const { type, sessionId } = useSearch({
    from: "/_authenticated/student/evaluate/$evaluateId",
  });
  const navigate = useNavigate();

  const { data: evaluation, isPending } = useEvaluationDetail(
    Number(evaluateId),
    type,
    sessionId,
  );

  // keyed by questionId — question ids are unique across categories.
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentCategoryIndex, setCurrentCategoryIndex] = useState(0);
  const [isFeedbackStep, setIsFeedbackStep] = useState(false);
  const [strength, setStrength] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const { mutate: submitEvaluation, isPending: isSubmitting } =
    useSubmitEvaluation();

  const listPath = "/student/evaluations";

  const { totalQuestions, answeredCount } = useMemo(() => {
    if (!evaluation || !Array.isArray(evaluation.categories)) {
      return { totalQuestions: 0, answeredCount: 0 };
    }
    const total = evaluation.categories.reduce(
      (acc, cat) => acc + (cat.questions?.length || 0),
      0,
    );
    return {
      totalQuestions: total,
      answeredCount: Object.values(answers).filter((v) => v >= 1).length,
    };
  }, [evaluation, answers]);

  const progressPercent =
    totalQuestions === 0
      ? 0
      : Math.round((answeredCount / totalQuestions) * 100);

  if (isPending) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto w-full min-w-0 space-y-6">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!evaluation) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto w-full min-w-0 space-y-3">
        <h2 className="text-xl font-bold">Evaluation not found</h2>
        <p className="text-muted-foreground">
          This evaluation assignment could not be loaded. It may no longer be
          available.
        </p>
        <Button variant="outline" onClick={() => navigate({ to: listPath })}>
          Go back to evaluations
        </Button>
      </div>
    );
  }

  const categories = Array.isArray(evaluation.categories)
    ? evaluation.categories
    : [];
  if (categories.length === 0 || totalQuestions === 0) {
    return (
      <div className="p-4 md:p-8 max-w-7xl mx-auto w-full min-w-0 space-y-3">
        <h2 className="text-xl font-bold">Evaluation form unavailable</h2>
        <p className="text-muted-foreground">
          {type === "teacher"
            ? "The evaluation form for this subject is not available right now. There may be no open evaluation session for your class yet, or the form has no questions."
            : "The evaluation form for this facility is not available right now. The session may be closed or the form has no questions."}
        </p>
        <Button variant="outline" onClick={() => navigate({ to: listPath })}>
          Go back to evaluations
        </Button>
      </div>
    );
  }

  const safeCategoryIndex = Math.min(
    currentCategoryIndex,
    categories.length - 1,
  );
  const activeCategory = categories[safeCategoryIndex]!;
  const isLastCategory = safeCategoryIndex === categories.length - 1;
  // The facility subtitle arrives as "2026-2027 · Term 1" from the API;
  // render the semester name ("1st Semester") from the typed fields instead.
  // Teacher subtitles carry subject/grade/section and pass through unchanged.
  const subtitleDisplay =
    evaluation.type === "facility" && evaluation.schoolYear
      ? `${evaluation.schoolYear} · ${semesterLabel(evaluation.term)}`
      : evaluation.targetSubtitle;

  const handleRatingChange = (questionId: number, rating: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: rating }));
  };

  const scrollToTop = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0 });
    }
  };

  const handleNext = () => {
    if (!isLastCategory) {
      setCurrentCategoryIndex((prev) => prev + 1);
      scrollToTop();
    } else {
      // Last category's Next opens the notes/comment step.
      setIsFeedbackStep(true);
      scrollToTop();
    }
  };

  const handleBackToQuestions = () => {
    setIsFeedbackStep(false);
    scrollToTop();
  };

  const handlePrev = () => {
    if (currentCategoryIndex > 0) {
      setCurrentCategoryIndex((prev) => prev - 1);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0 });
      }
    }
  };

  const handleSubmit = () => {
    setSubmitError(null);
    setSubmitSuccess(false);

    if (answeredCount < totalQuestions) {
      const remaining = totalQuestions - answeredCount;
      setSubmitError(
        `Answer ${remaining} more question${remaining === 1 ? "" : "s"} before submitting.`,
      );
      return;
    }

    const payloadAnswers = categories.flatMap((category) =>
      category.questions.map((question) => ({
        categoryId: category.categoryId,
        questionId: question.questionId,
        rateVal: answers[question.questionId] ?? 0,
      })),
    );

    if (payloadAnswers.length === 0) {
      setSubmitError("This evaluation has no questions to submit.");
      return;
    }

    if (evaluation.evaluationTypeId == null) {
      setSubmitError("Evaluation type is missing. Please contact QA.");
      return;
    }

    if (evaluation.type === "facility" && evaluation.evaluationSessionId == null) {
      setSubmitError("Evaluation session is missing for this facility evaluation.");
      return;
    }

    if (
      evaluation.type === "teacher" &&
      (!strength.trim() || !recommendation.trim())
    ) {
      setSubmitError("Please write both a Strength note and a Recommendation note.");
      return;
    }

    const optionalText = (value: string) => {
      const trimmed = value.trim();
      return trimmed ? trimmed : null;
    };

    const input: SubmitEvaluationInput = {
      answers: payloadAnswers,
      teacherId: evaluation.type === "teacher" ? evaluation.teacherId : null,
      subjectOfferingId:
        evaluation.type === "teacher" ? evaluation.subjectOfferingId : null,
      ...(evaluation.type === "teacher"
        ? {
            strengthNote: optionalText(strength),
            recommendationNote: optionalText(recommendation),
          }
        : { comment: optionalText(comment) }),
    };

    submitEvaluation(
      { sessionId: evaluation.evaluationSessionId!, input },
      {
      onSuccess: () => {
        setSubmitSuccess(true);
        window.setTimeout(() => navigate({ to: listPath }), 1200);
      },
      onError: (error) => {
        console.error("Submission failed", error);
        const message =
          typeof error === "object" &&
          error !== null &&
          "response" in error &&
          typeof (error as { response?: { data?: { message?: string } } })
            .response?.data?.message === "string"
            ? (error as { response?: { data?: { message?: string } } }).response!
                .data!.message!
            : "Failed to submit evaluation. Please try again.";
        setSubmitError(message);
      },
    });
  };

  return (
    <div className="flex min-w-0 scroll-pt-20 flex-col w-full bg-canvas-soft min-h-screen">
      {/* Sticky Header for Progress & Navigation */}
      <div className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-background/80 px-4 py-3 backdrop-blur-md md:px-8">
        <Link
          to={listPath}
          className="flex shrink-0 items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="mr-2 size-4" aria-hidden="true" /> Exit Evaluation
        </Link>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">
            {answeredCount}/{totalQuestions}
          </span>
          <div className="w-20 sm:w-32">
            <Progress value={progressPercent} className="h-2" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="min-w-0 flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6 md:space-y-8">
        {/* Header Card */}
        <div className="bg-card rounded-xl border border-hairline shadow-sm overflow-hidden">
          <div className="min-w-0 p-4 md:p-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground break-words scroll-mt-20">
                {evaluation.title}
              </h1>
              <div className="bg-muted text-foreground px-3 py-1.5 rounded-md text-sm font-medium break-words self-start">
                {evaluation.dueDate
                  ? `Due: ${new Intl.DateTimeFormat(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    }).format(new Date(evaluation.dueDate))}`
                  : `${evaluation.schoolYear} · ${semesterLabel(evaluation.term)}`}
              </div>
            </div>

            {evaluation.targetName !== evaluation.title || subtitleDisplay ? (
              <div className="flex flex-wrap items-center gap-3 text-sm">
                {/* targetName repeats the title for facility evaluations —
                    only show it when it adds information (e.g. teacher name). */}
                {evaluation.targetName &&
                evaluation.targetName !== evaluation.title ? (
                  <span className="font-semibold text-foreground">
                    {evaluation.targetName}
                  </span>
                ) : null}
                {subtitleDisplay ? (
                  <>
                    {evaluation.targetName &&
                    evaluation.targetName !== evaluation.title ? (
                      <span className="text-muted-foreground">·</span>
                    ) : null}
                    <span className="text-brand-accent font-medium">
                      {subtitleDisplay}
                    </span>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        {/* Category & Questions Section — or the final feedback step */}
        {isFeedbackStep ? (
          <>
            <div className="space-y-4 rounded-xl border border-hairline bg-card p-4 md:p-6 shadow-sm">
              {evaluation.type === "teacher" ? (
                <>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="taking-strengths"
                      className="text-base leading-relaxed font-bold text-foreground">
                      Strength note
                    </label>
                    <p className="text-xs text-muted-foreground">
                      What does this teacher do well? (required)
                    </p>
                    <textarea
                      id="taking-strengths"
                      rows={4}
                      maxLength={NOTE_MAX_LENGTH}
                      required
                      disabled={isSubmitting}
                      placeholder="e.g. Explains difficult topics with clear, relatable examples…"
                      value={strength}
                      onChange={(e) => setStrength(e.target.value)}
                      className={TEXTAREA_CLASS}
                    />
                    <p className="text-xs text-muted-foreground text-right tabular-nums">
                      {strength.length}/{NOTE_MAX_LENGTH}
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <label
                      htmlFor="taking-recommendations"
                      className="text-base leading-relaxed font-bold text-foreground">
                      Recommendation note
                    </label>
                    <p className="text-xs text-muted-foreground">
                      What should this teacher improve or do differently?
                      (required)
                    </p>
                    <textarea
                      id="taking-recommendations"
                      rows={4}
                      maxLength={NOTE_MAX_LENGTH}
                      required
                      disabled={isSubmitting}
                      placeholder="e.g. Gives feedback on graded work sooner so we can adjust…"
                      value={recommendation}
                      onChange={(e) => setRecommendation(e.target.value)}
                      className={TEXTAREA_CLASS}
                    />
                    <p className="text-xs text-muted-foreground text-right tabular-nums">
                      {recommendation.length}/{NOTE_MAX_LENGTH}
                    </p>
                  </div>
                </>
              ) : (
                <div className="flex min-w-0 flex-col gap-1.5">
                  <label
                    htmlFor="taking-comment"
                    className="text-base leading-relaxed font-bold text-foreground">
                    Comment{" "}
                    <span className="text-sm font-medium text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="taking-comment"
                    rows={4}
                    maxLength={NOTE_MAX_LENGTH}
                    disabled={isSubmitting}
                    placeholder="e.g. The lab is clean, but several units freeze during exams…"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    className={TEXTAREA_CLASS}
                  />
                  <p className="text-xs text-muted-foreground text-right tabular-nums">
                    {comment.length}/{NOTE_MAX_LENGTH}
                  </p>
                </div>
              )}
            </div>
          </>
        ) : (
        <div className="space-y-6">
          {/* Category Header — centered bar, same as QA forms (FormBuilder) */}
          <h2 className="w-full scroll-mt-20 rounded-lg border border-primary/20 bg-primary/5 px-4 py-2 text-center">
            <span className="text-sm font-semibold text-foreground">
              {activeCategory.title}
            </span>
            {activeCategory.weightPercentage != null ? (
              <span className="text-sm text-muted-foreground">
                {" "}
                ({activeCategory.weightPercentage}%)
              </span>
            ) : null}
          </h2>

          {/* Instructions — the form's stored description, QA-authored in
              the form builder. Hidden when the form has none. */}
          {evaluation.formDescription ? (
            <div className="bg-surface-card rounded-lg p-4 text-sm text-foreground/80 border border-hairline">
              <p className="whitespace-pre-line">{evaluation.formDescription}</p>
            </div>
          ) : null}

          {/* Question List */}
          <div className="grid gap-4">
            {activeCategory.questions.map((question, index) => (
              <Card
                key={question.questionId}
                className="shadow-sm border-hairline bg-card">
                <CardContent className="p-4 md:p-6">
                  <div className="flex flex-col md:flex-row md:items-start gap-4 md:gap-6">
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="font-medium text-base text-foreground leading-relaxed break-words">
                        <span className="text-muted-foreground mr-2">
                          {index + 1}.
                        </span>
                        {question.text}{" "}
                        <span className="text-destructive ml-1" aria-hidden="true">
                          *
                        </span>
                      </p>
                    </div>
                    <div className="flex w-full shrink-0 justify-center md:w-auto md:justify-end">
                      <Rating
                        disabled={isSubmitting}
                        value={answers[question.questionId] || 0}
                        onChange={(rating) =>
                          handleRatingChange(question.questionId, rating)
                        }
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
        )}

        {/* Submit status (inline, announced to assistive tech) */}
        {(submitError || submitSuccess) && (
          <div
            role={submitError ? "alert" : "status"}
            aria-live="polite"
            className={`rounded-lg border px-4 py-3 text-sm ${
              submitError
                ? "border-destructive/30 bg-destructive/5 text-destructive"
                : "border-success/30 bg-success/5 text-success"
            }`}>
            {submitError ??
              "Evaluation submitted successfully! Redirecting…"}
          </div>
        )}

        {/* Footer Navigation */}
        <div className="flex flex-col items-stretch gap-3 border-t border-hairline pt-6 mt-8 sm:flex-row sm:items-center sm:justify-between">
          <Button
            variant="outline"
            onClick={isFeedbackStep ? handleBackToQuestions : handlePrev}
            disabled={
              (!isFeedbackStep && safeCategoryIndex === 0) || isSubmitting
            }
            className="w-full sm:w-32 sm:flex-none">
            <ChevronLeft data-icon="inline-start" aria-hidden="true" />{" "}
            {isFeedbackStep ? "Back" : "Previous"}
          </Button>

          <div className="order-first w-full text-center text-sm text-muted-foreground sm:order-none sm:w-auto sm:text-left">
            {answeredCount < totalQuestions ? (
              <span>
                {answeredCount} of {totalQuestions} answered
              </span>
            ) : (
              <span className="text-success flex items-center justify-center sm:justify-start">
                <CheckCircle2
                  data-icon="inline-start"
                  aria-hidden="true"
                  className="text-success"
                />{" "}
                All questions answered
              </span>
            )}
          </div>

          {isFeedbackStep ? (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="w-full sm:w-40 sm:flex-none">
              {isSubmitting ? (
                <>
                  <Loader2
                    data-icon="inline-start"
                    aria-hidden="true"
                    className="animate-spin"
                  />{" "}
                  Submitting…
                </>
              ) : (
                "Submit Evaluation"
              )}
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="w-full sm:w-32 sm:flex-none">
              Next
              <ChevronRight data-icon="inline-end" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

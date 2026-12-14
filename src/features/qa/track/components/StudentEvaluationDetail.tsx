import { useState } from "react";
import { IconArrowLeft } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import type { EvaluationResultRow } from "@/features/qa/reports";
import { CARD_CLASS } from "../constants";
import {
  hasFeedbackText,
  matchesPeriod,
  useStudentEvaluation,
} from "../hooks/useStudentEvaluation";
import {
  CategoryPicker,
  QuestionTabHeading,
  ReadOnlyStars,
  SectionTitle,
  TeachersCard,
} from "./StudentEvaluationParts";

/** Student-written free text for the selected target, shown when present. */
function FeedbackText({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <h3 className="text-base leading-relaxed font-bold text-foreground">
        {label}
      </h3>
      <p className="mt-1 text-sm whitespace-pre-wrap break-words text-foreground">
        {text}
      </p>
    </div>
  );
}

/**
 * Per-student evaluation detail in the form-builder card layout: the
 * Teachers card (School Year + Semester filters, teachers below) beside
 * the sidebar on the left; on the right, Categories runs horizontally
 * above the Questions card, which lists the selected category's
 * questions with this student's rating on each. Categories/questions
 * load live from the session's form; per-student ratings come from the
 * tracking payload.
 */
export function StudentEvaluationDetail({
  row,
  schoolYears,
  onBack,
}: {
  row: EvaluationResultRow;
  schoolYears: string[];
  onBack: () => void;
}) {
  const { data, isLoading, isError } = useStudentEvaluation(row, schoolYears);

  const isFacility = row.evaluationType === "facility";

  const [schoolYear, setSchoolYear] = useState(data.schoolYear);
  const [semester, setSemester] = useState(data.semester);
  const [targetId, setTargetId] = useState<number | undefined>(
    data.targets[0]?.targetId,
  );
  const [categoryId, setCategoryId] = useState<number | undefined>(
    data.categories[0]?.categoryId,
  );
  // Questions/feedback heading tabs. Lifted so the Categories picker can
  // drop its selection while the feedback panel is open; switching
  // category or teacher always returns to Questions.
  const [activeTab, setActiveTab] = useState<"questions" | "feedback">(
    "questions",
  );
  const handleTargetChange = (id: number) => {
    setTargetId(id);
    setActiveTab("questions");
    // Facilities run different forms, so the new target's categories may
    // not contain the previously picked category — restart at its first.
    const nextTarget = data.targets.find((candidate) => candidate.targetId === id);
    setCategoryId(nextTarget?.categories[0]?.categoryId ?? data.categories[0]?.categoryId);
  };
  const handleCategoryChange = (id: number) => {
    setCategoryId(id);
    setActiveTab("questions");
  };

  const periodMatches = matchesPeriod(data, schoolYear, semester);
  const target = periodMatches
    ? (data.targets.find((candidate) => candidate.targetId === targetId) ??
      data.targets[0] ??
      null)
    : null;
  // The selected target's own form categories (each facility runs its own
  // session/form); the shared set only stands in while no target is picked.
  const activeCategories = target ? target.categories : data.categories;
  const category =
    activeCategories.find((candidate) => candidate.categoryId === categoryId) ??
    activeCategories[0];
  const totalWeight = activeCategories.reduce((sum, c) => sum + c.weight, 0);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to track evaluation"
          onClick={onBack}>
          <IconArrowLeft aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Track Evaluation — {row.studentName}
          </h1>
          <p className="text-sm text-muted-foreground">
            {row.studentId} · {data.formTitle} · {data.evaluationType}
          </p>
        </div>
      </header>

      {isError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load this student&apos;s evaluation form. Check your
          connection and try again.
        </p>
      ) : isLoading ? (
        <p className="rounded-xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground shadow-sm">
          Loading this student&apos;s evaluation form…
        </p>
      ) : !category ? (
        <p className="rounded-xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground shadow-sm">
          This session&apos;s form has no categories yet.
        </p>
      ) : (
        <div className="grid items-stretch gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
          <section className={CARD_CLASS}>
            <SectionTitle>
              {isFacility ? "Facilities" : "Teachers"}
            </SectionTitle>
            <TeachersCard
              data={data}
              target={target}
              onTargetChange={handleTargetChange}
              schoolYear={schoolYear}
              onSchoolYearChange={setSchoolYear}
              semester={semester}
              onSemesterChange={setSemester}
            />
          </section>

          <div className="flex min-w-0 flex-col gap-5">
            <section className={CARD_CLASS}>
              <SectionTitle
                right={
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                    {totalWeight}% allocated
                  </span>
                }>
                Categories
              </SectionTitle>
              <CategoryPicker
                categories={activeCategories}
                target={target}
                category={category}
                onCategoryChange={handleCategoryChange}
                hideSelection={activeTab === "feedback"}
              />
            </section>

            <section className={`${CARD_CLASS} flex-1`}>
              <div
                role="tablist"
                aria-label="Questions and written feedback"
                className="mb-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <QuestionTabHeading
                  label="Questions"
                  selected={activeTab === "questions"}
                  onClick={() => setActiveTab("questions")}
                />
                <QuestionTabHeading
                  label={isFacility ? "Comment" : "Strength and Recommendation"}
                  selected={activeTab === "feedback"}
                  showDot={target ? hasFeedbackText(target, isFacility) : false}
                  onClick={() => setActiveTab("feedback")}
                />
              </div>
              {!target ? (
                <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-10 text-center text-sm text-muted-foreground">
                  No evaluations recorded for this school year and semester —
                  pick the student&apos;s period to see their teachers and
                  ratings.
                </p>
              ) : (
                <>
                  {activeTab === "questions" ? (
                  <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full text-sm">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                            #
                          </th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                            Question
                          </th>
                          <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">
                            Student&apos;s rating
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {category.questions.map((question, index) => (
                          <tr
                            key={question.questionId}
                            className="border-t border-border">
                            <td className="px-3 py-2.5 text-muted-foreground tabular-nums">
                              {index + 1}
                            </td>
                            <td className="px-3 py-2.5 text-foreground">
                              {question.text}
                            </td>
                            <td className="px-3 py-2.5">
                              <div className="flex justify-end">
                                <ReadOnlyStars
                                  value={
                                    target.answers[question.questionId] ?? null
                                  }
                                />
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  ) : isFacility ? (
                    target.comment ? (
                      <FeedbackText label="Comment" text={target.comment} />
                    ) : (
                      <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-10 text-center text-sm text-muted-foreground">
                        No written feedback for {target.name} yet.
                      </p>
                    )
                  ) : target.strengthNote || target.recommendationNote ? (
                    <div className="space-y-4">
                      {target.strengthNote ? (
                        <FeedbackText
                          label="Strength note"
                          text={target.strengthNote}
                        />
                      ) : null}
                      {target.recommendationNote ? (
                        <FeedbackText
                          label="Recommendation note"
                          text={target.recommendationNote}
                        />
                      ) : null}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-10 text-center text-sm text-muted-foreground">
                      No written feedback for {target.name} yet.
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    {target.status !== "done"
                      ? `${target.name} has not submitted yet — ratings appear here once submitted.`
                      : Object.values(target.answers).some(
                            (value) => value !== null,
                          )
                        ? `Ratings this student gave ${target.name}.`
                        : "No ratings recorded for this submission yet."}
                  </p>
                </>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

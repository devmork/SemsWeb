import { useState } from "react";
import { IconArrowLeft, IconDownload, IconInbox } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/shared/components/TablePagination";
import { cn } from "@/shared/lib/utils";
import { semesterLabel } from "@/shared/lib/semester";
import {
  useFacilityReportDetail,
  useTeacherReportDetail,
} from "../hooks/useEvaluationReports";
import { EVALUATION_TYPE_LABELS } from "../constants";
import type {
  EvaluationKind,
  EvaluationReportQuery,
  ReportFeedbackEntry,
} from "../types";
import { RatingBar, RemarksPill } from "./RatingBar";
import { EvaluationReportExportDialog } from "./EvaluationReportExportDialog";
import { downloadReportWord } from "../utils/downloadReportWord";

const QUESTIONS_PAGE_SIZE = 5;

interface EvaluationReportDetailProps {
  kind: EvaluationKind;
  /** Teacher or facility id of the selected row. */
  targetId: string;
  targetName: string;
  query: EvaluationReportQuery;
  onBack: () => void;
}

function SectionTitle({ children }: { children: string }) {
  return (
    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
      {children}
    </h3>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </span>
      <div className="rounded-md border border-border px-3 py-2.5 text-sm break-words text-foreground">
        {value}
      </div>
    </div>
  );
}

/**
 * Clickable heading tab in the Questions card ("Questions" beside
 * "Strength and Recommendation" / "Comment"). Selected = dark with a
 * primary underline.
 */
function QuestionTabHeading({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 text-sm font-bold tracking-tight transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "text-foreground underline decoration-primary decoration-2 underline-offset-4"
          : "text-muted-foreground hover:text-foreground",
      )}>
      {label}
    </button>
  );
}

/** Scrollable list of students' written feedback entries, with a count. */
function EntriesList({
  title,
  entries,
}: {
  title: string;
  entries: ReportFeedbackEntry[];
}) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <h4 className="text-sm font-bold text-foreground">
        {title}{" "}
        <span className="font-medium text-muted-foreground tabular-nums">
          ({entries.length} {entries.length === 1 ? "entry" : "entries"})
        </span>
      </h4>
      {entries.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-6 text-center text-sm text-muted-foreground">
          No written entries recorded.
        </p>
      ) : (
        <ul className="max-h-[380px] space-y-3 overflow-y-auto rounded-lg border border-border p-3 pr-4">
          {entries.map((entry, index) => (
            <li key={index} className="space-y-0.5">
              <p className="text-sm whitespace-pre-wrap break-words text-foreground">
                {entry.text}
              </p>
              <p className="text-xs text-muted-foreground">
                {entry.submittedAt}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Report drill-down in the form-builder layout: Form Details and Overall
 * Rating on top, Categories and Questions below. The Questions card has
 * clickable Questions / Strength and Recommendation (or Comment)
 * headings; feedback is not per-category, so opening it drops the
 * Categories selection highlight.
 */
export function EvaluationReportDetail({
  kind,
  targetId,
  targetName,
  query,
  onBack,
}: EvaluationReportDetailProps) {
  const teacherDetail = useTeacherReportDetail(targetId, query, kind === "teacher");
  const facilityDetail = useFacilityReportDetail(targetId, query, kind === "facility");
  const active = kind === "teacher" ? teacherDetail : facilityDetail;
  const detail = active.data;

  // The Questions card shows one category at a time, chosen from the
  // Categories card; its questions are paged.
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [questionPage, setQuestionPage] = useState(1);
  const [activeTab, setActiveTab] = useState<"questions" | "feedback">(
    "questions",
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const selectedCategory =
    detail?.categories.find((c) => c.categoryId === selectedCategoryId) ??
    detail?.categories[0];
  const totalQuestions = selectedCategory?.questions.length ?? 0;
  const totalQuestionPages = Math.max(
    1,
    Math.ceil(totalQuestions / QUESTIONS_PAGE_SIZE),
  );
  const safeQuestionPage = Math.min(questionPage, totalQuestionPages);
  const pagedQuestions = (selectedCategory?.questions ?? []).slice(
    (safeQuestionPage - 1) * QUESTIONS_PAGE_SIZE,
    safeQuestionPage * QUESTIONS_PAGE_SIZE,
  );

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <Button variant="ghost" size="sm" className="-ml-2 self-start" onClick={onBack}>
          <IconArrowLeft /> Back to reports
        </Button>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Evaluation Reports
            </h1>
            <p className="text-sm text-muted-foreground">
              Per-category and per-question breakdowns for {targetName}.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="shrink-0"
            disabled={!detail}
            onClick={() => setPreviewOpen(true)}>
            <IconDownload /> Export Report
          </Button>
        </div>
      </header>

      {active.isPending ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 lg:col-span-2" />
          <Skeleton className="h-64" />
          <Skeleton className="h-96" />
          <Skeleton className="h-96 lg:col-span-2" />
        </div>
      ) : active.isError ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load this report. Check your connection and try again.
        </p>
      ) : !detail ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <IconInbox className="size-5" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-semibold text-foreground">Report not available</p>
            <p className="text-sm text-muted-foreground">
              No breakdown was recorded for {targetName} in this period.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent className="flex flex-col gap-4 p-5">
                <SectionTitle>Form Details</SectionTitle>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ReadOnlyField label="Form Title" value={detail.formTitle} />
                  <ReadOnlyField
                    label="Evaluation Type"
                    value={EVALUATION_TYPE_LABELS[detail.evaluationType]}
                  />
                </div>
                <ReadOnlyField label="Description" value={detail.description} />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex flex-col gap-3 p-5">
                <SectionTitle>Overall Rating</SectionTitle>
                <p className="text-4xl font-semibold tracking-tight tabular-nums text-foreground">
                  {detail.overallRating === null ? "—" : detail.overallRating.toFixed(2)}
                  <span className="text-lg font-normal text-muted-foreground"> / 5</span>
                </p>
                <RatingBar rating={detail.overallRating} className="w-full max-w-60" />
                <RemarksPill rating={detail.overallRating} />
                <p className="text-sm text-muted-foreground">
                  {detail.schoolYear} · {semesterLabel(detail.term)}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-3">
            {/* Same plain section + spacing as the Create Form card. */}
            <section className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Categories
                </h2>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-muted-foreground">
                  {detail.categories.reduce((sum, c) => sum + c.weight, 0)}% allocated
                </span>
              </div>
                <div className="flex flex-col gap-2">
                  {detail.categories.map((category) => {
                    const isSelected =
                      activeTab !== "feedback" &&
                      selectedCategory?.categoryId === category.categoryId;
                    return (
                      <button
                        key={category.categoryId}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => {
                          setSelectedCategoryId(category.categoryId);
                          setQuestionPage(1);
                          setActiveTab("questions");
                        }}
                        className={cn(
                          "flex w-full cursor-pointer flex-col gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          isSelected && "bg-muted",
                        )}>
                        <div className="flex items-baseline justify-between gap-3">
                          <span
                            className={cn(
                              "min-w-0 break-words text-sm text-foreground",
                              isSelected ? "font-semibold" : "font-medium",
                            )}>
                            {category.categoryName}
                          </span>
                          <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                            {category.averageRating === null
                              ? "—"
                              : category.averageRating.toFixed(2)}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {category.weight}% weight
                        </span>
                        <RatingBar rating={category.averageRating} className="w-full" />
                      </button>
                    );
                  })}
              </div>
            </section>

            {/* Same plain section style as the Track detail Questions card. */}
            <section className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm lg:col-span-2">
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
                  label={
                    kind === "facility"
                      ? "Comment"
                      : "Strength and Recommendation"
                  }
                  selected={activeTab === "feedback"}
                  onClick={() => setActiveTab("feedback")}
                />
              </div>
              <div role="tabpanel">
                {activeTab === "feedback" ? (
                  kind === "facility" ? (
                    <EntriesList title="Comments" entries={detail.comments} />
                  ) : (
                    <div className="space-y-5">
                      <EntriesList
                        title="Strengths"
                        entries={detail.strengths}
                      />
                      <EntriesList
                        title="Recommendations"
                        entries={detail.recommendations}
                      />
                    </div>
                  )
                ) : (
                  <>
                    {selectedCategory ? (
                      <div className="flex flex-col gap-1">
                    <h4 className="pb-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      {selectedCategory.categoryName}
                    </h4>
                    {pagedQuestions.length === 0 ? (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        No questions recorded for this category.
                      </p>
                    ) : (
                      <ul className="divide-y divide-border">
                        {pagedQuestions.map((question) => (
                          <li
                            key={question.questionId}
                            className="flex items-baseline justify-between gap-4 py-2.5">
                            <span className="min-w-0 break-words text-sm text-foreground">
                              {question.questionName}
                            </span>
                            <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
                              {question.averageRating === null
                                ? "—"
                                : question.averageRating.toFixed(2)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                    ) : null}
                    <TablePagination
                      meta={{
                        total: totalQuestions,
                        page: safeQuestionPage,
                        pageSize: QUESTIONS_PAGE_SIZE,
                        totalPages: totalQuestionPages,
                      }}
                      onPageChange={setQuestionPage}
                      showPageSize={false}
                      className="px-0"
                    />
                  </>
                )}
              </div>
            </section>
          </div>
        </>
      )}

      {detail ? (
        <EvaluationReportExportDialog
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          detail={detail}
          targetName={targetName}
          onDownload={() => downloadReportWord(detail, targetName)}
        />
      ) : null}
    </div>
  );
}

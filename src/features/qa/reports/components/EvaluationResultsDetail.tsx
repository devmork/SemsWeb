import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEvaluationResultsDetail } from "../hooks/useEvaluationResults";
import { EvaluationSummaryPanel } from "./EvaluationSummaryPanel";
import { ReportPreviewDialog } from "./ReportPreviewDialog";
import { semesterLabel } from "@/shared/lib/semester";
import { bandClasses } from "@/shared/lib/ratingBand";

interface EvaluationResultsDetailProps {
  targetId: number;
  evaluationTypeId: number;
  schoolYear: string | undefined;
  semester: number | undefined;
}

export function EvaluationResultsDetail({
  targetId,
  evaluationTypeId,
  schoolYear,
  semester,
}: EvaluationResultsDetailProps) {
  const { data, isPending, isError } = useEvaluationResultsDetail(
    targetId,
    evaluationTypeId,
    schoolYear,
    semester,
  );
  const [previewOpen, setPreviewOpen] = useState(false);

  if (isPending) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Evaluation Result
        </h1>
        <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
        Couldn&apos;t load this result. Check your connection and try again.
      </div>
    );
  }

  const yearLabel = data.schoolYear || "—";
  const termLabel = data.semester != null ? semesterLabel(data.semester) : "—";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Evaluation Result
          </h1>
          <p className="text-sm text-muted-foreground">{data.targetName}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" render={<Link to="/qa/reports/results">Back to results</Link>} />
          <Button onClick={() => setPreviewOpen(true)}>Export Report</Button>
        </div>
      </div>

      {/* Form Details */}
      <Card>
        <CardHeader>
          <CardTitle>Form Details</CardTitle>
          <CardDescription>
            {data.evaluationTypeName} &bull;{" "}
            {data.forms.length} form{data.forms.length === 1 ? "" : "s"} included
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {data.forms.map((f) => (
            <div
              key={f.formId}
              className="border-b border-border pb-4 last:border-0 last:pb-0">
              <h3 className="text-sm font-semibold text-foreground">{f.title}</h3>
              {f.description ? (
                <p className="text-sm text-muted-foreground">{f.description}</p>
              ) : null}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Overall Rating */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Overall Rating</CardTitle>
          <CardDescription>{data.ratingBand}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-5xl font-bold tabular-nums text-foreground">
              {data.overallRating.toFixed(2)}
            </span>
            <span className="text-xs uppercase tracking-wider text-muted-foreground">
              Overall rating (1 – 5)
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <Badge className={bandClasses(data.ratingBand)}>
              {data.ratingBand}
            </Badge>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>{yearLabel}</p>
              <p>{termLabel}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Categories + Questions */}
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>Weighted category averages and question breakdown</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.categories.map((category) => (
            <div
              key={category.categoryId}
              className="border-b border-border pb-4 last:border-0 last:pb-0">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {category.categoryName}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Weight {category.weight.toFixed(0)}%
                  </p>
                </div>
                <span className="text-sm font-medium text-foreground tabular-nums">
                  {category.averageRating.toFixed(2)}
                </span>
              </div>
              <div className="grid gap-2 text-sm">
                {category.questions.map((question) => (
                  <div
                    key={question.questionId}
                    className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {question.questionText}
                    </span>
                    <span className="text-foreground tabular-nums">
                      {question.averageRating.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {data.schoolYear && data.semester != null ? (
        <EvaluationSummaryPanel
          summaryKey={{
            targetId,
            evaluationTypeId,
            schoolYear: data.schoolYear,
            semester: data.semester,
          }}
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          Select a school year and semester to generate a summary.
        </p>
      )}

      <ReportPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        detail={data}
        summaryKey={
          data.schoolYear && data.semester != null
            ? {
                targetId,
                evaluationTypeId,
                schoolYear: data.schoolYear,
                semester: data.semester,
              }
            : null
        }
      />
    </div>
  );
}

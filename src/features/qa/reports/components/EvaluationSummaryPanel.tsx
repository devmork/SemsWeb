import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useEvaluationSummary,
  useGenerateEvaluationSummary,
  useSaveEvaluationSummary,
} from "../hooks/useEvaluationResults";
import { summaryErrorMessage } from "../services/evaluationResultsService";
import type { EvaluationSummary, EvaluationSummaryKey, EvaluationSummarySections } from "../types";
import { strengthLines } from "../utils/strengthLines";

const SECTION_MAX_LENGTH = 4000;

const TEXTAREA_CLASS =
  "w-full min-w-0 resize-y rounded-md border border-input bg-transparent px-2.5 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50";

function formatTimestamp(utc: string) {
  return new Date(utc).toLocaleString();
}


interface EvaluationSummaryPanelProps {
  summaryKey: EvaluationSummaryKey;
}

/** AI-generated Strengths/Recommendation summary: generate, edit + save, regenerate. */
export function EvaluationSummaryPanel({ summaryKey }: EvaluationSummaryPanelProps) {
  const summaryQuery = useEvaluationSummary(summaryKey);
  const generate = useGenerateEvaluationSummary(summaryKey);
  const save = useSaveEvaluationSummary(summaryKey);
  const [draft, setDraft] = useState<EvaluationSummarySections | null>(null);

  const summary = summaryQuery.data;
  // The API returns counts with empty sections until a summary is generated.
  const stored = summary && summary.strengths ? summary : null;
  const blockedReason = !summary
    ? null
    : summary.submissionCount < 5
      ? `Only ${summary.submissionCount} submission${summary.submissionCount === 1 ? "" : "s"} so far — at least 5 are needed to generate a summary.`
      : summary.textCount === 0
        ? "This term has no student texts to summarize yet."
        : null;

  function startEdit(current: EvaluationSummary) {
    save.reset();
    setDraft({ strengths: current.strengths, recommendation: current.recommendation });
  }

  function handleSave() {
    if (!draft) return;
    save.mutate(draft, {
      onSuccess: () => {
        setDraft(null);
        toast.success("Summary saved");
      },
    });
  }

  function handleGenerate() {
    generate.mutate(undefined, {
      onSuccess: () => {
        setDraft(null);
        toast.success(stored ? "Summary regenerated" : "Summary generated");
      },
    });
  }

  const draftInvalid =
    !!draft && (draft.strengths.trim() === "" || draft.recommendation.trim() === "");

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2">
            Summary
            {stored ? <Badge variant="secondary">AI-generated</Badge> : null}
          </CardTitle>
          <CardDescription>
            Strengths and Recommendation synthesized from this term&apos;s student
            texts, grounded in the ratings above.
          </CardDescription>
        </div>
        {summaryQuery.isSuccess && !draft ? (
          <div className="flex items-center gap-2">
            {stored ? (
              <Button variant="outline" size="sm" onClick={() => startEdit(stored)} disabled={generate.isPending}>
                Edit
              </Button>
            ) : null}
            <Button size="sm" onClick={handleGenerate} disabled={generate.isPending || !!blockedReason}>
              {generate.isPending ? "Generating…" : stored ? "Regenerate" : "Generate"}
            </Button>
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-4">
        {generate.isError ? (
          <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {summaryErrorMessage(generate.error)}
          </p>
        ) : null}

        {summaryQuery.isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : summaryQuery.isError ? (
          <p role="alert" className="text-sm text-destructive">
            Couldn&apos;t load the summary. {summaryErrorMessage(summaryQuery.error)}
          </p>
        ) : !stored ? (
          <p className="text-sm text-muted-foreground">
            {blockedReason ??
              "No summary yet. Generate one once this term has at least five submissions with student texts."}
            {summary
              ? ` This term: ${summary.submissionCount} submission${summary.submissionCount === 1 ? "" : "s"}, ${summary.textCount} student text${summary.textCount === 1 ? "" : "s"}.`
              : ""}
          </p>
        ) : draft ? (
          <div className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="summary-strengths" className="text-sm font-semibold text-foreground">
                Strengths
              </label>
              <textarea
                id="summary-strengths"
                rows={6}
                maxLength={SECTION_MAX_LENGTH}
                disabled={save.isPending}
                value={draft.strengths}
                onChange={(e) => setDraft({ ...draft, strengths: e.target.value })}
                className={TEXTAREA_CLASS}
              />
              <p className="text-xs text-muted-foreground">One strength per line, starting with “- ”.</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="summary-recommendation" className="text-sm font-semibold text-foreground">
                Recommendation
              </label>
              <textarea
                id="summary-recommendation"
                rows={5}
                maxLength={SECTION_MAX_LENGTH}
                disabled={save.isPending}
                value={draft.recommendation}
                onChange={(e) => setDraft({ ...draft, recommendation: e.target.value })}
                className={TEXTAREA_CLASS}
              />
            </div>
            {save.isError ? (
              <p role="alert" className="text-sm text-destructive">
                {summaryErrorMessage(save.error)}
              </p>
            ) : null}
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setDraft(null)} disabled={save.isPending}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave} disabled={save.isPending || draftInvalid}>
                {save.isPending ? "Saving…" : "Save"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-foreground">Strengths</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-foreground">
                {strengthLines(stored.strengths).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-sm font-semibold text-foreground">Recommendation</h3>
              <p className="whitespace-pre-line text-sm text-foreground">{stored.recommendation}</p>
            </section>
            <p className="text-xs text-muted-foreground">
              Generated {formatTimestamp(stored.generatedAtUtc)} by user {stored.generatedByUserId} ({stored.model})
              {stored.editedAtUtc
                ? ` · Edited ${formatTimestamp(stored.editedAtUtc)} by user ${stored.editedByUserId ?? "unknown"}`
                : ""}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

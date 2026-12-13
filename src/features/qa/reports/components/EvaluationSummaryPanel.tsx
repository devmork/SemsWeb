import { useState } from "react";
import { toast } from "sonner";
import { Lightbulb, MessageSquareText, ThumbsUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  /** Facility summaries are a single Comment card (students only wrote comments). */
  kind?: "teacher" | "facility";
}

/**
 * AI-generated student-text summary in the picked Bento layout (prototype
 * option B): teacher → Strengths + Recommendation note cards; facility →
 * one Comment card. Nothing renders until QA clicks Generate (or a summary
 * already exists); QA can edit and save either layout.
 */
export function EvaluationSummaryPanel({ summaryKey, kind = "teacher" }: EvaluationSummaryPanelProps) {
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
      : summary.textCount < 3
        ? `Only ${summary.textCount} student text${summary.textCount === 1 ? "" : "s"} so far — at least 3 are needed to generate a summary.`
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

  const generatedLine = stored
    ? `Generated ${formatTimestamp(stored.generatedAtUtc)} by user ${stored.generatedByUserId} (${stored.model})${
        stored.editedAtUtc
          ? ` · Edited ${formatTimestamp(stored.editedAtUtc)} by user ${stored.editedByUserId ?? "unknown"}`
          : ""
      }`
    : null;

  return (
    <section aria-label="Student text summary" className="space-y-3">
      {/* Header: title + actions. Content below only appears once generated. */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
            Summary
          </h2>
          {stored ? <Badge variant="secondary">AI-generated</Badge> : null}
        </div>
        {summaryQuery.isSuccess && !draft ? (
          <div className="flex items-center gap-2">
            {stored ? (
              <Button variant="outline" size="sm" onClick={() => startEdit(stored)} disabled={generate.isPending}>
                Edit
              </Button>
            ) : null}
            <Button size="sm" onClick={handleGenerate} disabled={generate.isPending || !!blockedReason}>
              {generate.isPending ? "Generating…" : stored ? "Regenerate" : "Generate Summary"}
            </Button>
          </div>
        ) : null}
      </div>

      {generate.isError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {summaryErrorMessage(generate.error)}
        </p>
      ) : null}

      {summaryQuery.isPending ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-36 w-full" />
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
          {kind === "facility" ? (
            <div className="space-y-4 rounded-xl border border-primary/20 bg-primary/5 p-5">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="summary-strengths" className="text-sm font-semibold text-foreground">
                  Strengths
                </label>
                <textarea
                  id="summary-strengths"
                  rows={5}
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
                  Comment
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
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="flex flex-col gap-1.5 rounded-xl border border-success/25 bg-success/5 p-5">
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
              <div className="flex flex-col gap-1.5 rounded-xl border border-warning/25 bg-warning/5 p-5">
                <label htmlFor="summary-recommendation" className="text-sm font-semibold text-foreground">
                  Recommendation
                </label>
                <textarea
                  id="summary-recommendation"
                  rows={6}
                  maxLength={SECTION_MAX_LENGTH}
                  disabled={save.isPending}
                  value={draft.recommendation}
                  onChange={(e) => setDraft({ ...draft, recommendation: e.target.value })}
                  className={TEXTAREA_CLASS}
                />
              </div>
            </div>
          )}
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
      ) : kind === "facility" ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
              <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary">
                <MessageSquareText className="size-3.5" aria-hidden="true" />
              </span>
              Comment
            </div>
            <ul className="mb-3 list-disc space-y-1.5 pl-5 text-sm text-foreground">
              {strengthLines(stored.strengths).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
              {stored.recommendation}
            </p>
          </div>
          <p className="text-xs text-muted-foreground">{generatedLine}</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-success/25 bg-success/5 p-5">
              <div className="mb-3 flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span className="flex size-7 items-center justify-center rounded-full bg-success/15 text-success">
                    <ThumbsUp className="size-3.5" aria-hidden="true" />
                  </span>
                  Strengths
                </span>
                <span className="rounded-full bg-success/15 px-2 py-0.5 text-xs font-medium text-success tabular-nums">
                  {strengthLines(stored.strengths).length}
                </span>
              </div>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-foreground">
                {strengthLines(stored.strengths).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-warning/25 bg-warning/5 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-warning/15 text-warning">
                  <Lightbulb className="size-3.5" aria-hidden="true" />
                </span>
                Recommendation
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                {stored.recommendation}
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{generatedLine}</p>
        </div>
      )}
    </section>
  );
}

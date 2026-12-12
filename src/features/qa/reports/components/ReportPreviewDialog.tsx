import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchEvaluationSummaryForExport } from "../hooks/useEvaluationResults";
import { summaryErrorMessage } from "../services/evaluationResultsService";
import type {
  EvaluationResultsDetail,
  EvaluationSummary,
  EvaluationSummaryKey,
} from "../types";
import { buildReportHtml, downloadReportWord } from "../utils/downloadReportWord";

interface ReportPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: EvaluationResultsDetail;
  /** Term key for the stored summary; null when the detail is unscoped. */
  summaryKey: EvaluationSummaryKey | null;
}

/**
 * Preview of the Word report exactly as downloaded: the same HTML template
 * rendered in a sandbox iframe. Download lives here, after review; a
 * summary-load failure surfaces an error instead of a silent partial report.
 */
export function ReportPreviewDialog({
  open,
  onOpenChange,
  detail,
  summaryKey,
}: ReportPreviewDialogProps) {
  const queryClient = useQueryClient();
  const [html, setHtml] = useState<string | null>(null);
  const [summary, setSummary] = useState<EvaluationSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);

  // Reset the previous preview when the dialog (re)opens.
  const [wasOpen, setWasOpen] = useState(false);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setHtml(null);
      setSummary(null);
      setError(null);
    }
  }

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void (async () => {
      try {
        // Reuses the summary panel's cache (saved edits); null when none exists.
        const fetched = summaryKey
          ? await fetchEvaluationSummaryForExport(queryClient, summaryKey)
          : null;
        const built = await buildReportHtml(detail, fetched);
        if (cancelled) return;
        setSummary(fetched);
        setHtml(built);
      } catch (err) {
        if (!cancelled) setError(summaryErrorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open, detail, summaryKey, queryClient]);

  async function handleDownload() {
    setDownloading(true);
    try {
      await downloadReportWord(detail, summary);
    } catch (err) {
      toast.error(`Export failed: ${summaryErrorMessage(err)}`);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Report Preview</DialogTitle>
          <DialogDescription>
            Review the report exactly as it will be downloaded, including the
            final edited summary when one exists.
          </DialogDescription>
        </DialogHeader>

        {error ? (
          <p
            role="alert"
            className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            Couldn&apos;t build the report preview. {error}
          </p>
        ) : html ? (
          <iframe
            title="Report preview"
            srcDoc={html}
            sandbox=""
            className="h-[65vh] w-full rounded-md border border-border bg-white"
          />
        ) : (
          <div className="space-y-2" aria-label="Loading report preview">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-[65vh] w-full" />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button onClick={() => void handleDownload()} disabled={!html || downloading}>
            {downloading ? "Downloading…" : "Download Report"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { Fragment } from "react";
import { IconDownload } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { semesterLabel } from "@/shared/lib/semester";
import { remarksForRating } from "../constants";
import type { EvaluationReportDetailData } from "../types";

interface EvaluationReportExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: EvaluationReportDetailData;
  targetName: string;
  onDownload: () => void | Promise<void>;
}

const RATING_SCALE_ROWS: { scale: number; remarks: string; range: string }[] = [
  { scale: 5, remarks: "Excellent", range: "5-4.21" },
  { scale: 4, remarks: "Good", range: "4.20-3.41" },
  { scale: 3, remarks: "Fair", range: "3.40-2.61" },
  { scale: 2, remarks: "Poor", range: "2.60-1.81" },
  { scale: 1, remarks: "Very Poor", range: "1.80-1.00" },
];

function formatRating(rating: number | null): string {
  return rating === null ? "—" : rating.toFixed(2);
}

/**
 * Print-preview style export dialog: renders the report as the official
 * survey-result document (letterhead, rating scale, per-question results)
 * before the user downloads it.
 */
export function EvaluationReportExportDialog({
  open,
  onOpenChange,
  detail,
  targetName,
  onDownload,
}: EvaluationReportExportDialogProps) {
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const overallRemarks = remarksForRating(detail.overallRating);
  const questions = detail.categories.flatMap((category) => category.questions);
  const rankedQuestions = questions.filter(
    (question) => question.averageRating !== null,
  );
  const strengths = [...rankedQuestions]
    .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
    .slice(0, 3);
  const recommendations = [...rankedQuestions]
    .sort((a, b) => (a.averageRating ?? 0) - (b.averageRating ?? 0))
    .slice(0, 3);
  const overallRow = (
    <tr className="font-bold">
      <td className="border border-black px-2 py-1 text-right">
        OVERALL RATING
      </td>
      <td className="border border-black px-2 py-1 text-center tabular-nums">
        {formatRating(detail.overallRating)}
      </td>
      <td className="border border-black px-2 py-1 text-center uppercase">
        {overallRemarks ?? "—"}
      </td>
    </tr>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Export Preview</DialogTitle>
          <DialogDescription>
            Preview of the official report document for {targetName}.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg bg-muted p-3 sm:p-6">
          <div className="mx-auto max-w-[820px] bg-white p-6 font-serif text-black shadow-sm sm:p-10">
            {/* Letterhead: seal spans both rows on the left, centered
                between the school address (top) and the Document Title
                (bottom); code and date stack in the right column. */}
            <div className="border border-black">
              <div className="flex">
                <div className="flex w-[150px] shrink-0 items-center justify-center border-r border-black p-2">
                  <img
                    src="/assets/logos/dmc-logo-normal.png"
                    alt="DMC College Foundation seal"
                    className="size-32 object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="grid grid-cols-[1fr_180px] divide-x divide-black border-b border-black">
                    <div className="p-2 text-center">
                      <p className="text-base font-bold">
                        DMC College Foundation, Inc.
                      </p>
                      <p className="text-sm">
                        Fr. Patangan Rd. Sta. Filomena, Dipol City, 7100
                      </p>
                    </div>
                    <div className="flex items-center justify-center p-2 text-center text-sm">
                      DMC-GCO-0010
                    </div>
                  </div>
                  <div className="grid grid-cols-[1fr_180px] divide-x divide-black">
                    <div className="p-2 text-sm">
                      Document Title:
                      <span className="block text-center text-base font-bold">
                        Students Satisfaction Survey Result
                      </span>
                      <span className="block text-center text-sm font-bold">
                        {semesterLabel(detail.term)} S.Y {detail.schoolYear}
                      </span>
                    </div>
                    <div className="p-2 text-sm">
                      Date:
                      <span className="block">{today}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Teacher reports carry the teacher's name and overall rating
                directly above the rating scale table. */}
            {detail.evaluationType === "teacher" ? (
              <div className="mt-6 grid grid-cols-[1fr_auto] items-center gap-4 text-sm">
                <p>
                  Teacher Name:{" "}
                  <span className="font-bold">{targetName}</span>
                </p>
                <div className="flex flex-col gap-0.5 text-right">
                  <p>
                    Overall Rating:{" "}
                    <span className="font-bold">
                      {formatRating(detail.overallRating)}
                    </span>
                  </p>
                  <p>
                    Remarks:{" "}
                    <span className="font-bold">{overallRemarks ?? "—"}</span>
                  </p>
                </div>
              </div>
            ) : null}

            {/* Rating scale */}
            <table
              className={`mx-auto w-full max-w-[440px] border-collapse text-sm ${
                detail.evaluationType === "teacher" ? "mt-4" : "mt-6"
              }`}>
              <thead>
                <tr>
                  <th className="border border-black px-2 py-1">Rating Scale</th>
                  <th className="border border-black px-2 py-1">
                    Verbal Description
                  </th>
                  <th className="border border-black px-2 py-1">Range</th>
                </tr>
              </thead>
              <tbody>
                {RATING_SCALE_ROWS.map((row) => (
                  <tr key={row.scale}>
                    <td className="border border-black px-2 py-1 text-center">
                      {row.scale}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {row.remarks}
                    </td>
                    <td className="border border-black px-2 py-1 text-center">
                      {row.range}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Results: teachers list each category with its questions;
                facilities keep the single facility-name header table. */}
            {detail.evaluationType === "teacher" ? (
              <table className="mt-8 w-full border-collapse text-sm">
                <tbody>
                  {detail.categories.map((category) => (
                    <Fragment key={category.categoryId}>
                      <tr className="bg-lime-400">
                        <th className="border border-black px-2 py-1 text-left">
                          {category.categoryName}
                        </th>
                        <th className="w-24 border border-black px-2 py-1">
                          Rating Scale
                        </th>
                        <th className="w-40 border border-black px-2 py-1">
                          Verbal Description
                        </th>
                      </tr>
                      {category.questions.map((question, index) => (
                        <tr key={question.questionId}>
                          <td className="border border-black px-2 py-1">
                            {index + 1}. {question.questionName}
                          </td>
                          <td className="border border-black px-2 py-1 text-center tabular-nums">
                            {formatRating(question.averageRating)}
                          </td>
                          <td className="border border-black px-2 py-1 text-center">
                            {remarksForRating(question.averageRating) ?? "—"}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                  {overallRow}
                </tbody>
              </table>
            ) : (
              <table className="mt-8 w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-lime-400">
                    <th className="border border-black px-2 py-1 text-left">
                      {targetName}
                    </th>
                    <th className="w-24 border border-black px-2 py-1">
                      Rating Scale
                    </th>
                    <th className="w-40 border border-black px-2 py-1">
                      Verbal Description
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((question, index) => (
                    <tr key={question.questionId}>
                      <td className="border border-black px-2 py-1">
                        {index + 1}. {question.questionName}
                      </td>
                      <td className="border border-black px-2 py-1 text-center tabular-nums">
                        {formatRating(question.averageRating)}
                      </td>
                      <td className="border border-black px-2 py-1 text-center">
                        {remarksForRating(question.averageRating) ?? "—"}
                      </td>
                    </tr>
                  ))}
                  {overallRow}
                </tbody>
              </table>
            )}

            {/* Teacher reports close with Strengths and Recommendations
                (derived from the highest/lowest rated questions);
                facilities keep the comments section. */}
            {detail.evaluationType === "teacher" ? (
              <>
                <div className="mt-6 text-sm">
                  <p className="font-bold">Strengths:</p>
                  {strengths.length === 0 ? (
                    <p className="mt-1">No rated questions recorded.</p>
                  ) : (
                    <ul className="mt-1 flex flex-col gap-1">
                      {strengths.map((question) => (
                        <li key={question.questionId}>
                          • {question.questionName} (
                          {formatRating(question.averageRating)})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="mt-4 text-sm">
                  <p className="font-bold">Recommendations:</p>
                  {recommendations.length === 0 ? (
                    <p className="mt-1">No rated questions recorded.</p>
                  ) : (
                    <ul className="mt-1 flex flex-col gap-1">
                      {recommendations.map((question) => (
                        <li key={question.questionId}>
                          • {question.questionName} (
                          {formatRating(question.averageRating)})
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-6">
                <p className="border border-black bg-lime-400 px-2 py-1 text-sm font-bold">
                  Unedited Comment(s):
                </p>
                <p className="border-x border-b border-black px-2 py-2 text-sm">
                  No comments recorded.
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}>
            Close
          </Button>
          <Button type="button" onClick={() => void onDownload()}>
            <IconDownload /> Download Word
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

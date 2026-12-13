import { semesterLabel } from "@/shared/lib/semester";
import { remarksForRating } from "../constants";
import type { EvaluationResultsDetail, EvaluationSummary } from "../types";
import { strengthLines } from "./strengthLines";

const RATING_SCALE_ROWS: { scale: number; remarks: string; range: string }[] = [
  { scale: 5, remarks: "Excellent", range: "5.00-4.50" },
  { scale: 4, remarks: "Good", range: "4.49-4.00" },
  { scale: 3, remarks: "Fair", range: "3.99-3.00" },
  { scale: 2, remarks: "Poor", range: "2.99-2.00" },
  { scale: 1, remarks: "Very Poor", range: "1.99-1.00" },
];

function formatRating(rating: number | null): string {
  return rating === null ? "—" : rating.toFixed(2);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function loadLogoDataUrl(): Promise<string> {
  try {
    const response = await fetch("/assets/logos/dmc-logo-normal.png");
    if (!response.ok) return "";
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onload = () =>
        resolve(typeof reader.result === "string" ? reader.result : "");
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  } catch {
    return "";
  }
}

/**
 * Builds the report's Word HTML template from the live detail. Closes with
 * the saved AI summary when one exists; never includes student text. Shared
 * by the download and the preview dialog so both render identically.
 */
export async function buildReportHtml(
  detail: EvaluationResultsDetail,
  summary: EvaluationSummary | null,
): Promise<string> {
  const targetName = detail.targetName;
  const logo = await loadLogoDataUrl();
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const overallRemarks = detail.ratingBand || remarksForRating(detail.overallRating) || "—";
  const cell = "border:1px solid black;padding:4px 8px;";
  const center = `${cell}text-align:center;`;
  const scaleRows = RATING_SCALE_ROWS.map(
    (row) =>
      `<tr><td style="${center}">${row.scale}</td><td style="${center}">${row.remarks}</td><td style="${center}">${row.range}</td></tr>`,
  ).join("");
  const isTeacher = detail.isTeacher;
  const questionRow = (
    question: EvaluationResultsDetail["categories"][number]["questions"][number],
    index: number,
  ) =>
    `<tr><td style="${cell}">${index + 1}. ${escapeHtml(question.questionText)}</td><td style="${center}">${formatRating(question.averageRating)}</td><td style="${center}">${escapeHtml(remarksForRating(question.averageRating) ?? "—")}</td></tr>`;
  const categoryRows = detail.categories
    .map((category) => {
      const header = `<tr style="background-color:#92d050;"><th style="${cell}text-align:left;">${escapeHtml(category.categoryName)}</th><th style="${center}">Rating Scale</th><th style="${center}">Verbal Description</th></tr>`;
      const rows = category.questions.map((q, i) => questionRow(q, i)).join("");
      return header + rows;
    })
    .join("");
  const documentTitle = detail.forms[0]?.title ?? targetName;
  const closingSections = summary
    ? isTeacher
      ? `<p style="margin-top:16px;margin-bottom:4px;"><b>Strengths:</b></p><p style="margin-top:0;">${strengthLines(summary.strengths).map((line) => `• ${escapeHtml(line)}`).join("<br />") || "—"}</p>` +
        `<p style="margin-top:16px;margin-bottom:4px;"><b>Recommendation:</b></p><p style="margin-top:0;">${escapeHtml(summary.recommendation).replaceAll("\n", "<br />") || "—"}</p>`
      : `<p style="margin-top:16px;margin-bottom:4px;"><b>Summary:</b></p><p style="margin-top:0;">${escapeHtml(summary.comment ?? summary.recommendation).replaceAll("\n", "<br />") || "—"}</p>`
    : "";
  const logoImg = logo
    ? `<img src="${logo}" width="140" height="140" alt="" />`
    : "";
  const teacherStrip =
    isTeacher
      ? `<table width="100%" style="border-collapse:collapse;margin-top:16px;"><tr><td style="padding:4px 8px;">Teacher Name: <b>${escapeHtml(targetName)}</b></td><td style="padding:4px 8px;text-align:center;">Overall Rating: <b>${formatRating(detail.overallRating)}</b></td><td style="padding:4px 8px;text-align:right;">Remarks: <b>${escapeHtml(overallRemarks)}</b></td></tr></table>`
      : "";
  const html = [
    '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word">',
    '<head><meta charset="utf-8" /><title>Evaluation Report</title>',
    "<style>body{font-family:'Times New Roman',Times,serif;color:black;}table{border-collapse:collapse;}</style></head>",
    "<body>",
    `<table width="100%" style="border-collapse:collapse;border:1px solid black;">`,
    "<tr>",
    `<td rowspan="2" width="150" valign="middle" style="${cell}text-align:center;">${logoImg}</td>`,
    `<td style="${cell}text-align:center;"><b>DMC College Foundation, Inc.</b><br />Fr. Patangan Rd. Sta. Filomena, Dipol City, 7100</td>`,
    `<td style="${cell}width:180px;text-align:center;">DMC-GCO-0010</td>`,
    "</tr>",
    "<tr>",
    `<td style="${cell}">Document Title:<br /><div align="center"><b>${escapeHtml(documentTitle)}</b><br /><b>${escapeHtml(semesterLabel(detail.semester))} S.Y ${escapeHtml(detail.schoolYear)}</b></div></td>`,
    `<td style="${cell}">Date:<br />${escapeHtml(today)}</td>`,
    "</tr></table>",
    teacherStrip,
    `<table align="center" width="440" style="border-collapse:collapse;margin-top:16px;">`,
    `<tr><th style="${center}">Rating Scale</th><th style="${center}">Verbal Description</th><th style="${center}">Range</th></tr>`,
    scaleRows,
    "</table>",
    `<table width="100%" style="border-collapse:collapse;margin-top:24px;">`,
    categoryRows,
    `<tr><td style="${cell}text-align:right;font-weight:bold;">OVERALL RATING</td><td style="${center}font-weight:bold;">${formatRating(detail.overallRating)}</td><td style="${center}font-weight:bold;text-transform:uppercase;">${escapeHtml(overallRemarks)}</td></tr>`,
    "</table>",
    closingSections,
    "</body></html>",
  ].join("\n");
  return html;
}

/** Downloads the report as a Word (.doc) document built from the live detail. */
export async function downloadReportWord(
  detail: EvaluationResultsDetail,
  summary: EvaluationSummary | null,
) {
  const html = await buildReportHtml(detail, summary);
  const blob = new Blob(["\ufeff", html], {
    type: "application/msword;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const slug = detail.targetName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const link = document.createElement("a");
  link.href = url;
  link.download = `evaluation-report-${slug || "report"}-${detail.schoolYear}-term${detail.semester ?? ""}.doc`;
  link.click();
  URL.revokeObjectURL(url);
}

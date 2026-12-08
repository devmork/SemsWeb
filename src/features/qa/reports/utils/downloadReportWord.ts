import { semesterLabel } from "@/shared/lib/semester";
import { remarksForRating } from "../constants";
import type { EvaluationReportDetailData } from "../types";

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

/** Downloads the report as a Word (.doc) document mirroring the preview. */
export async function downloadReportWord(
  detail: EvaluationReportDetailData,
  targetName: string,
) {
  const logo = await loadLogoDataUrl();
  const today = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const overallRemarks = remarksForRating(detail.overallRating) ?? "—";
  const cell = "border:1px solid black;padding:4px 8px;";
  const center = `${cell}text-align:center;`;
  const scaleRows = RATING_SCALE_ROWS.map(
    (row) =>
      `<tr><td style="${center}">${row.scale}</td><td style="${center}">${row.remarks}</td><td style="${center}">${row.range}</td></tr>`,
  ).join("");
  const isTeacher = detail.evaluationType === "teacher";
  const questionRow = (
    question: EvaluationReportDetailData["categories"][number]["questions"][number],
    index: number,
  ) =>
    `<tr><td style="${cell}">${index + 1}. ${escapeHtml(question.questionName)}</td><td style="${center}">${formatRating(question.averageRating)}</td><td style="${center}">${escapeHtml(remarksForRating(question.averageRating) ?? "—")}</td></tr>`;
  const categoryRows = detail.categories
    .map((category) => {
      const header = `<tr style="background-color:#92d050;"><th style="${cell}text-align:left;">${escapeHtml(category.categoryName)}</th><th style="${center}">Rating Scale</th><th style="${center}">Verbal Description</th></tr>`;
      const rows = category.questions.map((q, i) => questionRow(q, i)).join("");
      return header + rows;
    })
    .join("");
  const facilityRows = detail.categories
    .flatMap((category) => category.questions)
    .map((question, index) => questionRow(question, index))
    .join("");
  const resultsHeader = isTeacher
    ? ""
    : `<tr style="background-color:#92d050;"><th style="${cell}text-align:left;">${escapeHtml(targetName)}</th><th style="${center}">Rating Scale</th><th style="${center}">Verbal Description</th></tr>`;
  const rankedQuestions = detail.categories
    .flatMap((category) => category.questions)
    .filter((question) => question.averageRating !== null);
  const sectionHtml = (
    title: string,
    items: typeof rankedQuestions,
  ) =>
    `<p style="margin-top:16px;margin-bottom:4px;"><b>${title}</b></p><p style="margin-top:0;">${items.length > 0 ? items.map((q) => `• ${escapeHtml(q.questionName)} (${formatRating(q.averageRating)})`).join("<br />") : "No rated questions recorded."}</p>`;
  const closingSections = isTeacher
    ? sectionHtml(
        "Strengths:",
        [...rankedQuestions]
          .sort((a, b) => (b.averageRating ?? 0) - (a.averageRating ?? 0))
          .slice(0, 3),
      ) +
      sectionHtml(
        "Recommendations:",
        [...rankedQuestions]
          .sort((a, b) => (a.averageRating ?? 0) - (b.averageRating ?? 0))
          .slice(0, 3),
      )
    : `<table width="100%" style="border-collapse:collapse;margin-top:16px;"><tr style="background-color:#92d050;"><td style="${cell}font-weight:bold;">Unedited Comment(s):</td></tr><tr><td style="${cell}">No comments recorded.</td></tr></table>`;
  const logoImg = logo
    ? `<img src="${logo}" width="140" height="140" alt="" />`
    : "";
  const teacherStrip =
    detail.evaluationType === "teacher"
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
    `<td style="${cell}">Document Title:<br /><div align="center"><b>Students Satisfaction Survey Result</b><br /><b>${escapeHtml(semesterLabel(detail.term))} S.Y ${escapeHtml(detail.schoolYear)}</b></div></td>`,
    `<td style="${cell}">Date:<br />${escapeHtml(today)}</td>`,
    "</tr></table>",
    teacherStrip,
    `<table align="center" width="440" style="border-collapse:collapse;margin-top:16px;">`,
    `<tr><th style="${center}">Rating Scale</th><th style="${center}">Verbal Description</th><th style="${center}">Range</th></tr>`,
    scaleRows,
    "</table>",
    `<table width="100%" style="border-collapse:collapse;margin-top:24px;">`,
    resultsHeader,
    isTeacher ? categoryRows : facilityRows,
    `<tr><td style="${cell}text-align:right;font-weight:bold;">OVERALL RATING</td><td style="${center}font-weight:bold;">${formatRating(detail.overallRating)}</td><td style="${center}font-weight:bold;text-transform:uppercase;">${escapeHtml(overallRemarks)}</td></tr>`,
    "</table>",
    closingSections,
    "</body></html>",
  ].join("\n");
  const blob = new Blob(["\ufeff", html], {
    type: "application/msword;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const slug = targetName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const link = document.createElement("a");
  link.href = url;
  link.download = `evaluation-report-${slug || "report"}-${detail.schoolYear}-term${detail.term}.doc`;
  link.click();
  URL.revokeObjectURL(url);
}

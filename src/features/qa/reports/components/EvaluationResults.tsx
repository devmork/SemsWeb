import { useState } from "react";
import { EvaluationResultsTable } from "./EvaluationResultsTable";
import type { EvaluationResultRow } from "../types";

// Demo rows until a backend evaluation-results endpoint is available.
const DEMO_ROWS: EvaluationResultRow[] = [
  { id: "1", studentId: "2023-0444", studentName: "Alvarez, Sofie Mae", programCode: "BSIT - Bachelor of Science in Information Technology", stageAndTerm: "4th Year / 1st Semester", status: "done", submittedAt: "May 10, 2026, 9:14 AM", evaluationType: "teacher", formTitle: "Instructor Evaluation Form" },
  { id: "2", studentId: "2023-0512", studentName: "Bautista, Marco Luis", programCode: "BSBA - Bachelor of Science in Business Administration", stageAndTerm: "3rd Year / 1st Semester", status: "pending", submittedAt: null, evaluationType: "facility", formTitle: "Facilities Evaluation Form" },
  { id: "3", studentId: "2023-0610", studentName: "Castillo, Andrea Nicole", programCode: "BSIT - Bachelor of Science in Information Technology", stageAndTerm: "4th Year / 1st Semester", status: "done", submittedAt: "May 10, 2026, 10:02 AM", evaluationType: "teacher", formTitle: "Instructor Evaluation Form" },
  { id: "4", studentId: "2023-0721", studentName: "Dela Cruz, Gabriel Paolo", programCode: "BSED - Bachelor of Secondary Education", stageAndTerm: "2nd Year / 1st Semester", status: "done", submittedAt: "May 11, 2026, 8:45 AM", evaluationType: "teacher", formTitle: "Instructor Evaluation Form" },
  { id: "5", studentId: "2023-0833", studentName: "Evangelista, Hannah Claire", programCode: "BSHM - Bachelor of Science in Hospitality Management", stageAndTerm: "1st Year / 1st Semester", status: "pending", submittedAt: null, evaluationType: "facility", formTitle: "Facilities Evaluation Form" },
];

export function EvaluationResults() {
  const [isLoading] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Evaluation Results</h1>
        <p className="text-sm text-muted-foreground">
          Review student evaluation results for a session.
        </p>
      </header>

      <EvaluationResultsTable
        rows={DEMO_ROWS}
        isLoading={isLoading}
        schoolYearLabel="All school years"
        termLabel="All semesters"
      />

      <p className="text-xs text-muted-foreground">
        Showing demo data. Connect this page to an evaluation-results API endpoint to load live records.
      </p>
    </div>
  );
}

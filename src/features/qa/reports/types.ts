export type EvaluationStatus = "evaluated" | "not_evaluated";

export interface EvaluationResultRow {
  id: string;
  studentId: string;
  studentName: string;
  programCode: string;
  stageAndTerm: string;
  status: EvaluationStatus;
  submittedAt: string | null;
}

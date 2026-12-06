import { api } from "@/shared/api/client";
import { semesterLabel } from "@/shared/lib/semester";
import {
  EVALUATION_TYPE_LABELS,
  type EvaluationKind,
  type EvaluationResultRow,
  type EvaluationStatus,
  type EvaluationTeacherStatus,
} from "@/features/qa/reports";
import type { EvaluationTrackingServerFilters } from "../types";

const ALL = "all";

/** Raw row DTO from `GET /api/evaluation-tracking` (camelCase on the wire). */
type TrackingRowDto = {
  /** Stable composite row id "{StudentIdNumber}:{SessionId}". */
  id: string;
  studentIdNumber: string;
  /** "Last, First". */
  studentName: string;
  programCode: string;
  programName: string;
  yearLevel: number | null;
  schoolYear: string;
  /** Term (semester number): 1, 2 or 3 (Summer). */
  semester: number;
  evaluationType: EvaluationKind;
  formTitle: string;
  status: EvaluationStatus;
  submittedAtUtc: string | null;
  /** Assigned teachers with per-teacher status; teacher rows only, null otherwise. */
  teachers: EvaluationTeacherStatus[] | null;
};

/** Raw options DTO from `GET /api/evaluation-tracking/options`. */
type TrackingOptionsDto = {
  schoolYears: string[];
  programs: { programCode: string; programName: string }[];
};

/** Filter options behind the Track Evaluation page's selects. */
export interface TrackingOptions {
  schoolYears: string[];
  programs: { programCode: string; programName: string }[];
}

/** Select label -> stored term number (3 is the Summer term). */
const SEMESTER_VALUES: Record<string, number> = {
  "1st Semester": 1,
  "2nd Semester": 2,
  Summer: 3,
};

/** Select label -> enrollment year level. */
const YEAR_LEVEL_VALUES: Record<string, number> = {
  "1st Year": 1,
  "2nd Year": 2,
  "3rd Year": 3,
  "4th Year": 4,
};

/** Select label -> the backend's evaluation kind. */
const EVALUATION_TYPE_VALUES: Record<string, EvaluationKind> = {
  [EVALUATION_TYPE_LABELS.teacher]: "teacher",
  [EVALUATION_TYPE_LABELS.facility]: "facility",
};

/** Maps the UI's label filter values to query parameters; "all" is omitted. */
function toQueryParams(
  filters: EvaluationTrackingServerFilters,
): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  if (filters.schoolYear !== ALL) params.schoolYear = filters.schoolYear;
  const semester = SEMESTER_VALUES[filters.semester];
  if (semester !== undefined) params.semester = semester;
  const yearLevel = YEAR_LEVEL_VALUES[filters.yearLevel];
  if (yearLevel !== undefined) params.yearLevel = yearLevel;
  if (filters.programCode !== ALL) params.programCode = filters.programCode;
  const evaluationType = EVALUATION_TYPE_VALUES[filters.evaluationType];
  if (evaluationType !== undefined) params.evaluationType = evaluationType;
  if (filters.status !== ALL) params.status = filters.status;
  return params;
}

/** "1st", "2nd", "3rd", "4th", "11th", "21st", ... */
function ordinal(value: number): string {
  const remainder = Math.abs(value) % 100;
  if (remainder >= 11 && remainder <= 13) return `${value}th`;
  switch (Math.abs(value) % 10) {
    case 1:
      return `${value}st`;
    case 2:
      return `${value}nd`;
    case 3:
      return `${value}rd`;
    default:
      return `${value}th`;
  }
}

/** "1st Semester" / "2nd Semester" / "Summer" for a stored term number. */
function termLabel(semester: number): string {
  return semester === 3 ? "Summer" : semesterLabel(semester);
}

/** "4th Year / 1st Semester"; a missing year level renders the term alone. */
function formatStageAndTerm(yearLevel: number | null, semester: number): string {
  const term = termLabel(semester);
  return yearLevel == null ? term : `${ordinal(yearLevel)} Year / ${term}`;
}

/** "BSIT - Bachelor of Science in Information Technology", degrading gracefully. */
function formatProgram(code: string, name: string): string {
  if (!code) return name;
  if (!name) return code;
  return `${code} - ${name}`;
}

/** "May 10, 2026, 9:14 AM"; null and unparseable values render as null. */
function formatSubmittedAt(value: string | null): string | null {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

function toEvaluationResultRow(dto: TrackingRowDto): EvaluationResultRow {
  return {
    id: dto.id,
    studentId: dto.studentIdNumber,
    studentName: dto.studentName,
    programCode: formatProgram(dto.programCode, dto.programName),
    stageAndTerm: formatStageAndTerm(dto.yearLevel, dto.semester),
    status: dto.status,
    submittedAt: formatSubmittedAt(dto.submittedAtUtc),
    evaluationType: dto.evaluationType,
    formTitle: dto.formTitle,
    ...(dto.teachers ? { teachers: dto.teachers } : {}),
  };
}

export const trackingService = {
  /**
   * `GET /api/evaluation-tracking` — one tracking row per student per eligible
   * evaluation session. No pagination; the student search stays client-side.
   */
  async getTrackingRows(
    filters: EvaluationTrackingServerFilters,
  ): Promise<EvaluationResultRow[]> {
    const { data } = await api.get<TrackingRowDto[]>("/api/evaluation-tracking", {
      params: toQueryParams(filters),
    });
    return (data ?? []).map(toEvaluationResultRow);
  },

  /** `GET /api/evaluation-tracking/options` — real school years and programs. */
  async getTrackingOptions(): Promise<TrackingOptions> {
    const { data } = await api.get<TrackingOptionsDto>("/api/evaluation-tracking/options");
    return {
      schoolYears: data.schoolYears ?? [],
      programs: (data.programs ?? []).map((program) => ({
        programCode: program.programCode,
        programName: program.programName,
      })),
    };
  },
};

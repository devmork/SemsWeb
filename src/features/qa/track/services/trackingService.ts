import { api } from "@/shared/api/client";
import { semesterLabel } from "@/shared/lib/semester";
import type {
  EvaluationFacilityStatus,
  EvaluationKind,
  EvaluationResultRow,
  EvaluationStatus,
  EvaluationTeacherStatus,
} from "@/features/qa/reports";
import {
  ALL,
  EDUCATION_STAGE_VALUES,
  EVALUATION_TYPE_VALUES,
} from "../constants";
import type { EvaluationTrackingServerFilters } from "../types";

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
  /** Term (semester number): 1 or 2. */
  semester: number;
  evaluationType: EvaluationKind;
  formTitle: string;
  status: EvaluationStatus;
  submittedAtUtc: string | null;
  /** The student's ratings on a facility row's Submission; facility rows only. */
  answers?: { formQuestionId: number; rateValue: number }[] | null | undefined;
  /** Assigned teachers with per-teacher status; teacher rows only, null otherwise. */
  teachers: TrackingTeacherDto[] | null;
  /** The evaluated facility; facility rows only, when the API provides it. */
  facilityName?: string | null | undefined;
  /** Student-written Comment on a facility row's Submission; facility rows only. */
  comment?: string | null | undefined;
  /** Evaluated facilities with per-facility status; facility rows only. */
  facilities?: TrackingFacilityDto[] | null | undefined;
};

type TrackingFacilityDto = {
  facilityId?: number | undefined;
  facilityName: string;
  status: EvaluationStatus;
  /** Real submission time for this facility, when the API returns one. */
  submittedAtUtc?: string | null | undefined;
  submittedAt?: string | null | undefined;
  /** Student-written Comment for this facility submission, when provided. */
  comment?: string | null | undefined;
  /** The student's ratings on this facility submission, when done. */
  answers?: { formQuestionId: number; rateValue: number }[] | null | undefined;
};

type TrackingTeacherDto = {
  teacherId: number;
  teacherName: string;
  status: EvaluationStatus;
  /** Real submission time for this teacher, when the API returns one. */
  submittedAtUtc?: string | null | undefined;
  submittedAt?: string | null | undefined;
  /** Student-written Strength note for this teacher submission, when provided. */
  strengthNote?: string | null | undefined;
  /** Student-written Recommendation note for this teacher submission, when provided. */
  recommendationNote?: string | null | undefined;
  /** The student's ratings on this teacher submission, when done. */
  answers?: { formQuestionId: number; rateValue: number }[] | null | undefined;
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

/** Maps the UI's label filter values to query parameters; "all" is omitted. */
function toQueryParams(
  filters: EvaluationTrackingServerFilters,
): Record<string, string | number> {
  const params: Record<string, string | number> = {};
  const yearLevel = EDUCATION_STAGE_VALUES[filters.educationStage];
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

/** "4th Year / 1st Semester"; a missing year level renders the term alone. */
function formatStageAndTerm(yearLevel: number | null, semester: number): string {
  const term = semesterLabel(semester);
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
    schoolYear: dto.schoolYear ?? "",
    semester: dto.semester,
    yearLevel: dto.yearLevel,
    status: dto.status,
    submittedAt: formatSubmittedAt(dto.submittedAtUtc),
    evaluationType: dto.evaluationType,
    formTitle: dto.formTitle,
    ...(dto.teachers
      ? {
          teachers: dto.teachers.map(
            (teacher): EvaluationTeacherStatus => ({
              teacherId: teacher.teacherId,
              teacherName: teacher.teacherName,
              status: teacher.status,
              // Prefer the teacher's own submittedAtUtc; done teachers fall
              // back to the row's most-recent submission time.
              submittedAt: formatSubmittedAt(
                teacher.submittedAtUtc ??
                  teacher.submittedAt ??
                  (teacher.status === "done" ? dto.submittedAtUtc : null),
              ),
              strengthNote: teacher.strengthNote ?? null,
              recommendationNote: teacher.recommendationNote ?? null,
              answers: teacher.answers ?? [],
            }),
          ),
        }
      : {}),
    facilityName: dto.facilityName ?? null,
    ...(dto.facilities
      ? {
          facilities: dto.facilities.map(
            (facility): EvaluationFacilityStatus => ({
              facilityId: facility.facilityId,
              facilityName: facility.facilityName,
              status: facility.status,
              submittedAt: formatSubmittedAt(
                facility.submittedAtUtc ?? facility.submittedAt ?? null,
              ),
              comment: facility.comment ?? null,
              answers: facility.answers ?? [],
            }),
          ),
        }
      : dto.evaluationType === "facility"
        ? {
            // The API returns a facility row's Submission inline; expose it as
            // the single evaluated facility target.
            facilities: [
              {
                facilityName: dto.facilityName ?? dto.formTitle,
                status: dto.status,
                submittedAt: formatSubmittedAt(dto.submittedAtUtc),
                comment: dto.comment ?? null,
                answers: dto.answers ?? [],
              },
            ],
          }
        : {}),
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

/**
 * Lifecycle phase of a session. The API derives it from the UTC window on
 * every write (`SessionPhaseUtility`), so the UI only ever displays it —
 * there is no manual Draft/Open/Closed state anymore.
 */
export type SessionPhase = "Upcoming" | "Ongoing" | "Ended";

/** Mirrors `SemsApi.DTO.Session.GetSessionRequest`. */
export interface Session {
  id: number;
  formId: number;
  formTitle: string | null;
  evaluationTypeId: number;
  evaluationTypeName: string | null;
  schoolYear: string | null;
  semester: number;
  /** One or more year levels this session targets (plain grade scale: 0 = Nursery, −1 = Kinder 1, −2 = Kinder 2, 1–12 = Grade N). */
  yearLevels: number[];
  opensAtUtc: string | null;
  closesAtUtc: string | null;
  phase: SessionPhase;
  isAvailableNow: boolean;
  createdBy: string | null;
  createdOn: string | null;
  lastModifiedBy: string | null;
  lastModifiedOn: string | null;
}

/** Mirrors `SemsApi.DTO.Session.CreateSessionRequest`. */
export interface CreateSessionInput {
  formId: number;
  schoolYear: string;
  semester: number;
  yearLevels: number[];
  opensAtUtc: string | null;
  closesAtUtc: string | null;
}

/** The bound form never changes; every other field is editable on PUT. */
export interface UpdateSessionInput {
  schoolYear: string;
  semester: number;
  yearLevels: number[];
  opensAtUtc: string | null;
  closesAtUtc: string | null;
}

/** `GET /api/sessions` envelope — mirrors `SemsApi.DTO.Common.PagedResult<T>`. */
export interface PagedSessions {
  data: Session[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

export const MIN_GRADE_LEVEL = -2;
export const MAX_GRADE_LEVEL = 12;

/**
 * Sessions store the same plain grade scale as the student roster
 * (`Students.YearLevel`) and subject offerings (`ProgramSubjects.StudentLevel`):
 * 1–12 = Grade N, 0 = Nursery, −1 = Kinder 1, −2 = Kinder 2. The negatives
 * never render — users only ever see the labels below.
 */
export function formatGradeLevel(value: number): string {
  if (value === 0) return "Nursery";
  if (value === -1) return "Kinder 1";
  if (value === -2) return "Kinder 2";
  if (value >= 1 && value <= 12) return `Grade ${value}`;
  return `Level ${value}`;
}

/** Renders multiple year levels as a comma-separated list for table cells. */
export function formatGradeLevels(yearLevels: number[]): string {
  if (yearLevels.length === 0) return "—";
  return yearLevels.map(formatGradeLevel).join(", ");
}

export const GRADE_LEVEL_OPTIONS: { value: number; label: string }[] = Array.from(
  { length: MAX_GRADE_LEVEL - MIN_GRADE_LEVEL + 1 },
  (_, index) => {
    const value = MIN_GRADE_LEVEL + index;
    return { value, label: formatGradeLevel(value) };
  },
);

/**
 * Mirrors `SemsApi/Utilities/SessionPhaseUtility.Resolve` — used to keep an
 * optimistically updated row honest before the invalidation refetch lands.
 */
export function resolveSessionPhase(
  opensAtUtc: string | null,
  closesAtUtc: string | null,
  now: Date = new Date(),
): SessionPhase {
  if (opensAtUtc && new Date(opensAtUtc) > now) return "Upcoming";
  if (closesAtUtc && new Date(closesAtUtc) <= now) return "Ended";
  return "Ongoing";
}

export function sessionPhaseVariant(phase: SessionPhase) {
  switch (phase) {
    case "Ongoing":
      return "default";
    case "Ended":
      return "secondary";
    case "Upcoming":
    default:
      return "outline";
  }
}

import type { Session } from "../types";

/**
 * Fixture list for `sessionService.getSessions` while `USE_FIXTURES` is on.
 * Windows are written so each `phase` matches what `resolveSessionPhase`
 * would derive from them, and the titles follow the format the Evaluation
 * Reports session dropdown renders (`{formTitle} · {schoolYear} T{semester}`).
 *
 * Only the list read is mocked — create/update/delete still call the API.
 */
export const FIXTURE_SESSIONS: Session[] = [
  {
    id: 1,
    formId: 1,
    formTitle: "Guidance Office Evaluation",
    evaluationTypeId: 1,
    evaluationTypeName: "Facility",
    schoolYear: "2026-2027",
    semester: 1,
    yearLevels: [11, 12],
    opensAtUtc: "2026-11-01T00:00:00Z",
    closesAtUtc: "2026-12-20T23:59:00Z",
    phase: "Ongoing",
    isAvailableNow: true,
    createdBy: "Vince Erasmo",
    createdOn: "2026-10-25T08:12:00Z",
    lastModifiedBy: null,
    lastModifiedOn: null,
  },
  {
    id: 2,
    formId: 2,
    formTitle: "Teacher Evaluation - JHS-SHS",
    evaluationTypeId: 2,
    evaluationTypeName: "Teacher",
    schoolYear: "2026-2027",
    semester: 1,
    yearLevels: [7, 8, 9, 10, 11, 12],
    opensAtUtc: "2026-11-15T00:00:00Z",
    closesAtUtc: "2026-12-31T23:59:00Z",
    phase: "Ongoing",
    isAvailableNow: true,
    createdBy: "Vince Erasmo",
    createdOn: "2026-11-10T09:40:00Z",
    lastModifiedBy: null,
    lastModifiedOn: null,
  },
  {
    id: 3,
    formId: 1,
    formTitle: "Facility Evaluation - 1st Quarter",
    evaluationTypeId: 1,
    evaluationTypeName: "Facility",
    schoolYear: "2026-2027",
    semester: 1,
    yearLevels: [11, 12],
    opensAtUtc: "2026-08-01T00:00:00Z",
    closesAtUtc: "2026-09-30T23:59:00Z",
    phase: "Ended",
    isAvailableNow: false,
    createdBy: "Vince Erasmo",
    createdOn: "2026-07-20T14:05:00Z",
    lastModifiedBy: null,
    lastModifiedOn: null,
  },
  {
    id: 4,
    formId: 2,
    formTitle: "Teacher Evaluation - 2nd Semester",
    evaluationTypeId: 2,
    evaluationTypeName: "Teacher",
    schoolYear: "2026-2027",
    semester: 2,
    yearLevels: [7, 8, 9, 10, 11, 12],
    opensAtUtc: "2027-01-05T00:00:00Z",
    closesAtUtc: "2027-02-20T23:59:00Z",
    phase: "Upcoming",
    isAvailableNow: false,
    createdBy: "Vince Erasmo",
    createdOn: "2026-11-28T11:15:00Z",
    lastModifiedBy: null,
    lastModifiedOn: null,
  },
];

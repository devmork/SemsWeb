import type {
  FacilityDetailResult,
  FacilitySubmission,
  FacilitySummary,
} from "../types";

/**
 * Fixture data for the Evaluation Reports page — mirrors the reference design
 * (Guidance Office: 30 responses, overall 4.46). Facility IDs here are the
 * keys `FIXTURE_DETAILS` is looked up by, so keep them in sync with
 * `FIXTURE_SUMMARY`.
 */
export const FIXTURE_SUMMARY: FacilitySummary[] = [
  {
    facilityId: 1,
    facilityName: "Guidance Office",
    responseCount: 30,
    averageRating: 4.46,
  },
  {
    facilityId: 2,
    facilityName: "Library",
    responseCount: 26,
    averageRating: 4.18,
  },
  {
    facilityId: 3,
    facilityName: "Guidance Clinic",
    responseCount: 19,
    averageRating: 3.92,
  },
  {
    facilityId: 4,
    facilityName: "Speech Laboratory",
    responseCount: 12,
    averageRating: 4.05,
  },
];

const GUIDANCE_OFFICE: FacilityDetailResult = {
  facilityId: 1,
  facilityName: "Guidance Office",
  responseCount: 30,
  averageRating: 4.46,
  categories: [
    {
      categoryId: 1,
      categoryName: "General",
      categoryRate: 40,
      responseCount: 240,
      averageRating: 4.57,
    },
    {
      categoryId: 2,
      categoryName: "Services",
      categoryRate: 20,
      responseCount: 210,
      averageRating: 4.4,
    },
    {
      categoryId: 3,
      categoryName: "Counseling Services",
      categoryRate: 20,
      responseCount: 210,
      averageRating: 4.39,
    },
    {
      categoryId: 4,
      categoryName: "Testing and Follow Up",
      categoryRate: 20,
      responseCount: 120,
      averageRating: 4.48,
    },
  ],
  questions: [
    // General
    {
      questionId: 101,
      categoryId: 1,
      questionName: "Guidance office is accessible to the students",
      responseCount: 30,
      averageRating: 4.63,
    },
    {
      questionId: 102,
      categoryId: 1,
      questionName:
        "I am aware of the existence of the guidance office in our school",
      responseCount: 30,
      averageRating: 4.7,
    },
    {
      questionId: 103,
      categoryId: 1,
      questionName: "Guidance office has several guidance programs",
      responseCount: 30,
      averageRating: 4.43,
    },
    {
      questionId: 104,
      categoryId: 1,
      questionName:
        "School staff and faculty informed me about the programs under guidance office",
      responseCount: 30,
      averageRating: 4.5,
    },
    {
      questionId: 105,
      categoryId: 1,
      questionName: "Guidance programs were announced through orientations",
      responseCount: 30,
      averageRating: 4.57,
    },
    // Services
    {
      questionId: 201,
      categoryId: 2,
      questionName: "The guidance office attends to students promptly",
      responseCount: 30,
      averageRating: 4.4,
    },
    {
      questionId: 202,
      categoryId: 2,
      questionName: "Records and requests are released on time",
      responseCount: 30,
      averageRating: 4.37,
    },
    {
      questionId: 203,
      categoryId: 2,
      questionName: "The office is open during its posted hours",
      responseCount: 30,
      averageRating: 4.43,
    },
    // Counseling Services
    {
      questionId: 301,
      categoryId: 3,
      questionName: "Counseling sessions are available when needed",
      responseCount: 30,
      averageRating: 4.36,
    },
    {
      questionId: 302,
      categoryId: 3,
      questionName: "Counselors listen without judgment",
      responseCount: 30,
      averageRating: 4.47,
    },
    {
      questionId: 303,
      categoryId: 3,
      questionName: "Confidentiality is respected during sessions",
      responseCount: 30,
      averageRating: 4.33,
    },
    // Testing and Follow Up
    {
      questionId: 401,
      categoryId: 4,
      questionName: "Standardized tests are scheduled properly",
      responseCount: 30,
      averageRating: 4.5,
    },
    {
      questionId: 402,
      categoryId: 4,
      questionName: "Test results are explained to students",
      responseCount: 30,
      averageRating: 4.46,
    },
    {
      questionId: 403,
      categoryId: 4,
      questionName: "Follow-up sessions are conducted after testing",
      responseCount: 30,
      averageRating: 4.47,
    },
  ],
};

const LIBRARY: FacilityDetailResult = {
  facilityId: 2,
  facilityName: "Library",
  responseCount: 26,
  averageRating: 4.18,
  categories: [
    {
      categoryId: 5,
      categoryName: "General",
      categoryRate: 40,
      responseCount: 104,
      averageRating: 4.25,
    },
    {
      categoryId: 6,
      categoryName: "Services",
      categoryRate: 60,
      responseCount: 156,
      averageRating: 4.13,
    },
  ],
  questions: [
    {
      questionId: 501,
      categoryId: 5,
      questionName: "The library is easy to find and access",
      responseCount: 26,
      averageRating: 4.31,
    },
    {
      questionId: 502,
      categoryId: 5,
      questionName: "Library rules are posted and observed",
      responseCount: 26,
      averageRating: 4.19,
    },
    {
      questionId: 601,
      categoryId: 6,
      questionName: "Books and references are complete for my grade level",
      responseCount: 26,
      averageRating: 4.04,
    },
    {
      questionId: 602,
      categoryId: 6,
      questionName: "Librarians assist students politely",
      responseCount: 26,
      averageRating: 4.35,
    },
    {
      questionId: 603,
      categoryId: 6,
      questionName: "Borrowing and returning books is fast",
      responseCount: 26,
      averageRating: 4.0,
    },
  ],
};

const CLINIC: FacilityDetailResult = {
  facilityId: 3,
  facilityName: "Guidance Clinic",
  responseCount: 19,
  averageRating: 3.92,
  categories: [
    {
      categoryId: 7,
      categoryName: "General",
      categoryRate: 50,
      responseCount: 95,
      averageRating: 4.02,
    },
    {
      categoryId: 8,
      categoryName: "Services",
      categoryRate: 50,
      responseCount: 95,
      averageRating: 3.82,
    },
  ],
  questions: [
    {
      questionId: 701,
      categoryId: 7,
      questionName: "The clinic is clean and well maintained",
      responseCount: 19,
      averageRating: 4.11,
    },
    {
      questionId: 702,
      categoryId: 7,
      questionName: "Medical supplies are available",
      responseCount: 19,
      averageRating: 3.93,
    },
    {
      questionId: 801,
      categoryId: 8,
      questionName: "The clinic is open during class hours",
      responseCount: 19,
      averageRating: 3.74,
    },
    {
      questionId: 802,
      categoryId: 8,
      questionName: "Students are attended to without long waiting",
      responseCount: 19,
      averageRating: 3.79,
    },
  ],
};

const SPEECH_LAB: FacilityDetailResult = {
  facilityId: 4,
  facilityName: "Speech Laboratory",
  responseCount: 12,
  averageRating: 4.05,
  categories: [
    {
      categoryId: 9,
      categoryName: "General",
      categoryRate: 40,
      responseCount: 48,
      averageRating: 4.12,
    },
    {
      categoryId: 10,
      categoryName: "Services",
      categoryRate: 60,
      responseCount: 72,
      averageRating: 4.0,
    },
  ],
  questions: [
    {
      questionId: 901,
      categoryId: 9,
      questionName: "Headsets and equipment are working properly",
      responseCount: 12,
      averageRating: 3.92,
    },
    {
      questionId: 902,
      categoryId: 9,
      questionName: "The room is comfortable for listening activities",
      responseCount: 12,
      averageRating: 4.33,
    },
    {
      questionId: 1001,
      categoryId: 10,
      questionName: "The laboratory schedule is followed",
      responseCount: 12,
      averageRating: 4.08,
    },
    {
      questionId: 1002,
      categoryId: 10,
      questionName: "Audio materials match the lessons",
      responseCount: 12,
      averageRating: 3.99,
    },
  ],
};

export const FIXTURE_DETAILS: Record<number, FacilityDetailResult> = {
  [GUIDANCE_OFFICE.facilityId]: GUIDANCE_OFFICE,
  [LIBRARY.facilityId]: LIBRARY,
  [CLINIC.facilityId]: CLINIC,
  [SPEECH_LAB.facilityId]: SPEECH_LAB,
};

/** Mutable on purpose: "Reset submission" removes a row so the list reflects it. */
export const FIXTURE_SUBMISSIONS: FacilitySubmission[] = [
  {
    submissionId: 5001,
    studentId: 42,
    studentName: "Alvarez, Sofie Mae",
    studentNumber: "2026-01042",
    facilityId: 1,
    facilityName: "Guidance Office",
    submittedAtUtc: "2026-11-18T09:42:00Z",
  },
  {
    submissionId: 5002,
    studentId: 44,
    studentName: "Castillo, Andrea Nicole",
    studentNumber: "2026-01044",
    facilityId: 1,
    facilityName: "Guidance Office",
    submittedAtUtc: "2026-11-18T10:15:00Z",
  },
  {
    submissionId: 5003,
    studentId: 45,
    studentName: "Dela Cruz, Gabriel Paolo",
    studentNumber: "2026-01045",
    facilityId: 2,
    facilityName: "Library",
    submittedAtUtc: "2026-11-19T13:08:00Z",
  },
  {
    submissionId: 5004,
    studentId: 47,
    studentName: "Fernandez, Rafael Miguel",
    studentNumber: "2026-01047",
    facilityId: 1,
    facilityName: "Guidance Office",
    submittedAtUtc: "2026-11-19T15:24:00Z",
  },
  {
    submissionId: 5005,
    studentId: 50,
    studentName: "Mendoza, Bianca Isabel",
    studentNumber: "2026-01050",
    facilityId: 3,
    facilityName: "Guidance Clinic",
    submittedAtUtc: "2026-11-20T11:37:00Z",
  },
];

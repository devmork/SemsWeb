import type {
  EvaluationReportCategory,
  EvaluationReportDetailData,
  EvaluationReportQuery,
  FacilityRatingRow,
  ReportFeedbackEntry,
  TeacherRatingRow,
} from "../types";

/**
 * Evaluation Reports data access.
 *
 * No reports endpoint exists in the API yet, so these methods resolve the
 * demo dataset below (mirroring the Figma prototype). When the backend
 * lands, swap the bodies for `api.get(...)` calls — the hooks and the page
 * only depend on these signatures.
 */

/**
 * Demo written-feedback entries (the service is demo-backed until the
 * reports endpoint lands). Swap for API-sourced entries with the endpoint.
 */
const DEMO_STRENGTHS: ReportFeedbackEntry[] = [
  {
    text: "Explains difficult topics step by step and checks understanding before moving on.",
    submittedAt: "Dec 1, 2025",
  },
  {
    text: "Always prepared — lessons start on time and objectives are clear from the first slide.",
    submittedAt: "Dec 2, 2025",
  },
  {
    text: "Gives examples from real life that make abstract lessons easy to remember.",
    submittedAt: "Dec 3, 2025",
  },
  {
    text: "Approachable after class; answers questions patiently even outside consultation hours.",
    submittedAt: "Dec 4, 2025",
  },
];

const DEMO_RECOMMENDATIONS: ReportFeedbackEntry[] = [
  {
    text: "Return graded outputs sooner so we can correct mistakes while the lesson is fresh.",
    submittedAt: "Dec 1, 2025",
  },
  {
    text: "Summarize the lesson at the end of each meeting to help review before exams.",
    submittedAt: "Dec 3, 2025",
  },
  {
    text: "Less seatwork repetition on Fridays would leave more time for discussion.",
    submittedAt: "Dec 4, 2025",
  },
];

const DEMO_COMMENTS: ReportFeedbackEntry[] = [
  {
    text: "Clean and organized, but several units freeze during hands-on activities.",
    submittedAt: "Dec 1, 2025",
  },
  {
    text: "Restrooms are well maintained; bins should be emptied more often during peak hours.",
    submittedAt: "Dec 2, 2025",
  },
  {
    text: "Lighting is good, though the air-conditioning makes the back rows too cold.",
    submittedAt: "Dec 4, 2025",
  },
];

type TeacherDemoRow = TeacherRatingRow & { schoolYear: string; term: number };
type FacilityDemoRow = FacilityRatingRow & { schoolYear: string; term: number };

const TEACHER_ROWS: TeacherDemoRow[] = [
  // 2026-2027 · 1st Semester
  { teacherId: "4101", teacherName: "Santos, Maria Clara", rating: 4.76, responseCount: 188, schoolYear: "2026-2027", term: 1 },
  { teacherId: "4102", teacherName: "Reyes, Juan Miguel", rating: 4.62, responseCount: 172, schoolYear: "2026-2027", term: 1 },
  { teacherId: "4103", teacherName: "Dela Rosa, Ana Marie", rating: 4.38, responseCount: 165, schoolYear: "2026-2027", term: 1 },
  { teacherId: "4104", teacherName: "Garcia, Carlo Jose", rating: 3.92, responseCount: 158, schoolYear: "2026-2027", term: 1 },
  { teacherId: "4105", teacherName: "Torres, Bea Katrina", rating: 3.35, responseCount: 141, schoolYear: "2026-2027", term: 1 },
  { teacherId: "4106", teacherName: "Mendoza, Paul Vincent", rating: 2.48, responseCount: 96, schoolYear: "2026-2027", term: 1 },
  // 2026-2027 · 2nd Semester
  { teacherId: "4101", teacherName: "Santos, Maria Clara", rating: 4.81, responseCount: 176, schoolYear: "2026-2027", term: 2 },
  { teacherId: "4102", teacherName: "Reyes, Juan Miguel", rating: 4.55, responseCount: 160, schoolYear: "2026-2027", term: 2 },
  { teacherId: "4103", teacherName: "Dela Rosa, Ana Marie", rating: 4.29, responseCount: 149, schoolYear: "2026-2027", term: 2 },
  { teacherId: "4104", teacherName: "Garcia, Carlo Jose", rating: 4.05, responseCount: 144, schoolYear: "2026-2027", term: 2 },
  // 2025-2026 · 1st Semester
  { teacherId: "4101", teacherName: "Santos, Maria Clara", rating: 4.68, responseCount: 201, schoolYear: "2025-2026", term: 1 },
  { teacherId: "4103", teacherName: "Dela Rosa, Ana Marie", rating: 4.44, responseCount: 187, schoolYear: "2025-2026", term: 1 },
];

const FACILITY_ROWS: FacilityDemoRow[] = [
  // 2026-2027 · 1st Semester
  { facilityId: "guidance-office", facilityName: "Guidance Office", rating: 4.46, responseCount: 30, schoolYear: "2026-2027", term: 1 },
  { facilityId: "library", facilityName: "Library", rating: 4.18, responseCount: 26, schoolYear: "2026-2027", term: 1 },
  { facilityId: "guidance-clinic", facilityName: "Guidance Clinic", rating: 3.92, responseCount: 19, schoolYear: "2026-2027", term: 1 },
  { facilityId: "speech-laboratory", facilityName: "Speech Laboratory", rating: 4.05, responseCount: 12, schoolYear: "2026-2027", term: 1 },
  { facilityId: "gymnasium", facilityName: "Gymnasium", rating: 2.74, responseCount: 21, schoolYear: "2026-2027", term: 1 },
  { facilityId: "clinic-annex", facilityName: "Clinic Annex", rating: 1.65, responseCount: 9, schoolYear: "2026-2027", term: 1 },
  // 2026-2027 · 2nd Semester
  { facilityId: "guidance-office", facilityName: "Guidance Office", rating: 4.52, responseCount: 28, schoolYear: "2026-2027", term: 2 },
  { facilityId: "library", facilityName: "Library", rating: 4.24, responseCount: 25, schoolYear: "2026-2027", term: 2 },
  { facilityId: "speech-laboratory", facilityName: "Speech Laboratory", rating: 3.98, responseCount: 11, schoolYear: "2026-2027", term: 2 },
  // 2025-2026 · 1st Semester
  { facilityId: "guidance-office", facilityName: "Guidance Office", rating: 4.39, responseCount: 34, schoolYear: "2025-2026", term: 1 },
  { facilityId: "library", facilityName: "Library", rating: 4.11, responseCount: 29, schoolYear: "2025-2026", term: 1 },
];

function question(
  id: string,
  name: string,
  averageRating: number,
  _responseCount: number,
): EvaluationReportCategory["questions"][number] {
  return { questionId: id, questionName: name, averageRating, responseCount: _responseCount };
}

function teacherCategories(responses: number): EvaluationReportCategory[] {
  return [
    {
      categoryId: "teaching-strategies",
      categoryName: "Teaching Strategies",
      weight: 40,
      averageRating: 4.71,
      responseCount: responses,
      questions: [
        question("ts-1", "The teacher explains lessons clearly and at a pace students can follow", 4.71, responses),
        question("ts-2", "Lessons are organized and objectives are stated at the start", 4.66, responses),
        question("ts-3", "The teacher uses examples and activities that aid understanding", 4.74, responses),
      ],
    },
    {
      categoryId: "classroom-management",
      categoryName: "Classroom Management",
      weight: 30,
      averageRating: 4.58,
      responseCount: responses,
      questions: [
        question("cm-1", "The teacher maintains order and handles disruptions fairly", 4.58, responses),
        question("cm-2", "Class rules are clear and consistently enforced", 4.55, responses),
        question("cm-3", "Seating and classroom activities are managed efficiently", 4.6, responses),
      ],
    },
    {
      categoryId: "communication",
      categoryName: "Communication",
      weight: 20,
      averageRating: 4.55,
      responseCount: responses,
      questions: [
        question("com-1", "The teacher communicates lesson objectives and expectations clearly", 4.52, responses),
        question("com-2", "Feedback on student work is clear and timely", 4.58, responses),
        question("com-3", "The teacher listens and responds to student questions", 4.55, responses),
      ],
    },
    {
      categoryId: "professionalism",
      categoryName: "Professionalism",
      weight: 10,
      averageRating: 4.66,
      responseCount: responses,
      questions: [
        question("pr-1", "The teacher comes prepared and on time for classes", 4.69, responses),
        question("pr-2", "The teacher treats students fairly and respectfully", 4.64, responses),
        question("pr-3", "The teacher demonstrates mastery of the subject matter", 4.65, responses),
      ],
    },
  ];
}

function facilityCategories(responses: number): EvaluationReportCategory[] {
  return [
    {
      categoryId: "general",
      categoryName: "General",
      weight: 40,
      averageRating: 4.57,
      responseCount: responses,
      questions: [
        question("g-1", "Guidance office is accessible to the students", 4.63, responses),
        question("g-2", "I am aware of the existence of the guidance office in our school", 4.7, responses),
        question("g-3", "Guidance office has several guidance programs", 4.57, responses),
      ],
    },
    {
      categoryId: "services",
      categoryName: "Services",
      weight: 20,
      averageRating: 4.4,
      responseCount: responses,
      questions: [
        question("s-1", "The guidance office attends to students promptly", 4.4, responses),
        question("s-2", "Records and requests are released on time", 4.37, responses),
        question("s-3", "The office is open during its posted hours", 4.43, responses),
      ],
    },
    {
      categoryId: "counseling-services",
      categoryName: "Counseling Services",
      weight: 20,
      averageRating: 4.39,
      responseCount: responses,
      questions: [
        question("cs-1", "Counseling sessions are scheduled and conducted privately", 4.35, responses),
        question("cs-2", "Students feel comfortable sharing concerns with the guidance staff", 4.43, responses),
      ],
    },
    {
      categoryId: "testing-and-follow-up",
      categoryName: "Testing and Follow Up",
      weight: 20,
      averageRating: 4.48,
      responseCount: responses,
      questions: [
        question("tf-1", "Testing schedules and results are communicated on time", 4.45, responses),
        question("tf-2", "Follow-up guidance activities are announced to students", 4.51, responses),
      ],
    },
  ];
}

function byPeriod<T extends { schoolYear: string; term: number }>(
  rows: T[],
  query: EvaluationReportQuery,
): T[] {
  return rows.filter(
    (row) => row.schoolYear === query.schoolYear && row.term === query.term,
  );
}

export const evaluationReportService = {
  async getTeacherReports(query: EvaluationReportQuery): Promise<TeacherRatingRow[]> {
    return byPeriod(TEACHER_ROWS, query).map((row) => ({
      teacherId: row.teacherId,
      teacherName: row.teacherName,
      rating: row.rating,
      responseCount: row.responseCount,
    }));
  },

  async getFacilityReports(query: EvaluationReportQuery): Promise<FacilityRatingRow[]> {
    return byPeriod(FACILITY_ROWS, query).map((row) => ({
      facilityId: row.facilityId,
      facilityName: row.facilityName,
      rating: row.rating,
      responseCount: row.responseCount,
    }));
  },

  async getTeacherReportDetail(
    teacherId: string,
    query: EvaluationReportQuery,
  ): Promise<EvaluationReportDetailData | null> {
    const row = byPeriod(TEACHER_ROWS, query).find((r) => r.teacherId === teacherId);
    if (!row) return null;
    return {
      evaluationType: "teacher",
      formTitle: "JHS-SHS Evaluation",
      description: "Evaluation form for Junior and Senior High School teachers.",
      overallRating: row.rating,
      responseCount: row.responseCount,
      schoolYear: query.schoolYear,
      term: query.term,
      categories: teacherCategories(row.responseCount),
      strengths: DEMO_STRENGTHS,
      recommendations: DEMO_RECOMMENDATIONS,
      comments: [],
    };
  },

  async getFacilityReportDetail(
    facilityId: string,
    query: EvaluationReportQuery,
  ): Promise<EvaluationReportDetailData | null> {
    const row = byPeriod(FACILITY_ROWS, query).find((r) => r.facilityId === facilityId);
    if (!row) return null;
    return {
      evaluationType: "facility",
      formTitle: `${row.facilityName} Evaluation`,
      description: "Evaluation form for school facilities and offices.",
      overallRating: row.rating,
      responseCount: row.responseCount,
      schoolYear: query.schoolYear,
      term: query.term,
      categories: facilityCategories(row.responseCount),
      strengths: [],
      recommendations: [],
      comments: DEMO_COMMENTS,
    };
  },
};

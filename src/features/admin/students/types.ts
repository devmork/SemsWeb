/** Mirrors `SemsApi.DTO.Student.StudentListItemResponse` (camelCase on the wire). */
export interface StudentRow {
  studentId: number;
  idNumber: string;
  firstName: string | null;
  middleName: string | null;
  lastName: string | null;
  fullName: string;
  email: string | null;
  course: string | null;
  strand: string | null;
  yearLevel: number;
  status: string;
  hasAccount: boolean;
  hasPassword: boolean;
}

export function fullNameOf(row: StudentRow): string {
  return [row.firstName, row.middleName, row.lastName]
    .filter(Boolean)
    .join(" ");
}

export interface GetStudentsParams {
  search?: string | undefined;
  accountStatus?: string | undefined;
  yearLevel?: number | undefined;
  program?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

export interface StudentFilterOptions {
  programs: string[];
  yearLevels: number[];
}

export interface BulkStudentRegistrationResult {
  studentId: number;
  success: boolean;
  emailAccepted: boolean;
  message: string;
}

export interface BulkRegisterStudentsResponse {
  results: BulkStudentRegistrationResult[];
}

export interface StudentsPage {
  students: StudentRow[];
  meta: {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
  };
}

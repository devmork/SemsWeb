import { api } from "@/shared/api/client";
import type {
  BulkRegisterStudentsResponse,
  GetStudentsParams,
  StudentFilterOptions,
  StudentRow,
  StudentsPage,
} from "../types";

function toDtoArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }
  return [];
}

/** `GET /api/students` — paginated roster (admin only). */
export const studentService = {
  async getStudents(params?: GetStudentsParams): Promise<StudentsPage> {
    const { data } = await api.get<unknown>("/api/students", {
      params: {
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.accountStatus ? { accountStatus: params.accountStatus } : {}),
        ...(params?.yearLevel !== undefined ? { yearLevel: params.yearLevel } : {}),
        ...(params?.program ? { program: params.program } : {}),
        ...(params?.page !== undefined ? { page: params.page } : {}),
        ...(params?.pageSize !== undefined ? { pageSize: params.pageSize } : {}),
      },
    });
    const rows = toDtoArray<StudentRow>(data);
    // The backend wraps the paged result in { data, meta }; fall back defensively.
    const payload = data as { data?: unknown; meta?: unknown };
    const meta = payload.meta as
      | { total: number; page: number; pageSize: number; totalPages: number }
      | undefined;
    return {
      students: rows,
      meta: meta ?? { total: rows.length, page: 1, pageSize: rows.length, totalPages: 1 },
    };
  },

  /** `GET /api/students/filter-options` — distinct programs and year levels in the roster. */
  async getFilterOptions(): Promise<StudentFilterOptions> {
    const { data } = await api.get<StudentFilterOptions>("/api/students/filter-options");
    return {
      programs: data.programs ?? [],
      yearLevels: data.yearLevels ?? [],
    };
  },

  /** `POST /api/auth/students/{id}/register` — provisions an account (admin only). */
  async createStudent(studentId: number): Promise<{ emailAccepted: boolean; message: string }> {
    const { data } = await api.post<{ emailAccepted: boolean; message: string }>(
      `/api/auth/students/${studentId}/register`,
    );
    return data;
  },

  /** `POST /api/auth/students/bulk-register` — provisions accounts for many students (admin only). */
  async bulkRegisterStudents(
    studentIds: number[],
  ): Promise<BulkRegisterStudentsResponse> {
    const { data } = await api.post<BulkRegisterStudentsResponse>(
      "/api/auth/students/bulk-register",
      { studentIds },
    );
    return { results: data.results ?? [] };
  },

  /** Resends setup email only for passwordless accounts. */
  async resendStudentSetup(studentId: number): Promise<{ emailAccepted: boolean; message: string }> {
    const { data } = await api.post<{ emailAccepted: boolean; message: string }>(
      `/api/auth/students/${studentId}/setup-emails`,
    );
    return data;
  },

};

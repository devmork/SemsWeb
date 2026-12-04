import { api } from "@/shared/api/client";
import type { GetStudentsParams, StudentRow, StudentsPage } from "../types";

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

  /** `POST /api/auth/students/{id}/register` — provisions an account (admin only). */
  async createStudent(
    studentId: number,
    payload: { email: string; firstName: string; lastName: string },
  ): Promise<{ defaultPassword: string }> {
    const { data } = await api.post<{ defaultPassword: string }>(
      `/api/auth/students/${studentId}/register`,
      payload,
    );
    return data;
  },

  /** `POST /api/auth/students/{id}/reset-password` — restores the Default password (admin only). */
  async resetPassword(studentId: number): Promise<{ defaultPassword: string }> {
    const { data } = await api.post<{ defaultPassword: string }>(
      `/api/auth/students/${studentId}/reset-password`,
      {},
    );
    return data;
  },
};

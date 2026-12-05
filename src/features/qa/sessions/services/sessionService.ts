import { api } from "@/shared/api/client";
import { USE_FIXTURES } from "@/shared/config/devFixtures";
import { FIXTURE_SESSIONS } from "./sessionFixtures";
import type {
  CreateSessionInput,
  PagedSessions,
  Session,
  SessionPhase,
  UpdateSessionInput,
} from "../types";

/** Mirrors `SemsApi.DTO.Session.GetSessionRequest` (camelCase on the wire). */
type SessionDto = {
  sessionId: number;
  formId: number;
  formTitle: string | null;
  evaluationTypeId: number;
  evaluationTypeName: string | null;
  schoolYear: string | null;
  semester: number;
  yearLevels: number[];
  opensAtUtc: string | null;
  closesAtUtc: string | null;
  phase: SessionPhase;
  isAvailableNow: boolean;
  createdBy: string | null;
  createdOn: string | null;
  lastModifiedBy: string | null;
  lastModifiedOn: string | null;
};

/** Mirrors `SemsApi.DTO.Common.PagedResult<T>`: `{ data, meta }`. */
type PagedDto<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

function toSession(dto: SessionDto): Session {
  return {
    id: dto.sessionId,
    formId: dto.formId,
    formTitle: dto.formTitle,
    evaluationTypeId: dto.evaluationTypeId,
    evaluationTypeName: dto.evaluationTypeName,
    schoolYear: dto.schoolYear,
    semester: dto.semester,
    yearLevels: dto.yearLevels,
    opensAtUtc: dto.opensAtUtc,
    closesAtUtc: dto.closesAtUtc,
    phase: dto.phase,
    isAvailableNow: dto.isAvailableNow,
    createdBy: dto.createdBy,
    createdOn: dto.createdOn,
    lastModifiedBy: dto.lastModifiedBy,
    lastModifiedOn: dto.lastModifiedOn,
  };
}

export const sessionService = {
  /**
   * `GET /api/sessions` — paginated (`PagedResult`). Filters mirror the
   * controller's query string: formId, schoolYear, semester, yearLevel, phase.
   * `pageSize` is capped at 100 by `PaginationRequest.Normalize`.
   */
  async getSessions(params?: {
    formId?: number;
    schoolYear?: string;
    semester?: number;
    yearLevel?: number;
    phase?: SessionPhase;
    page?: number;
    pageSize?: number;
  }): Promise<PagedSessions> {
    if (USE_FIXTURES) {
      return {
        data: FIXTURE_SESSIONS,
        meta: {
          total: FIXTURE_SESSIONS.length,
          page: 1,
          pageSize: FIXTURE_SESSIONS.length,
          totalPages: 1,
        },
      };
    }
    const { data } = await api.get<PagedDto<SessionDto>>("/api/sessions", {
      params,
    });
    return { data: data.data.map(toSession), meta: data.meta };
  },

  async getSession(id: number): Promise<Session> {
    const { data } = await api.get<SessionDto>(`/api/sessions/${id}`);
    return toSession(data);
  },

  /** `POST /api/sessions` → 201 with the created session, no envelope. */
  async createSession(input: CreateSessionInput): Promise<Session> {
    const { data } = await api.post<SessionDto>("/api/sessions", input);
    return toSession(data);
  },

  /** `PUT /api/sessions/{id}` → 200 with the updated session, no envelope. */
  async updateSession(
    id: number,
    input: UpdateSessionInput,
  ): Promise<Session> {
    const { data } = await api.put<SessionDto>(`/api/sessions/${id}`, input);
    return toSession(data);
  },

  /** `DELETE /api/sessions/{id}` → 204; 409 when submissions reference it. */
  async deleteSession(id: number): Promise<void> {
    await api.delete(`/api/sessions/${id}`);
  },
};

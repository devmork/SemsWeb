import { api } from "@/shared/api/client";
import type {
  CreateQaInvitationRequest,
  GetQaInvitationsParams,
  QaInvitationRow,
  QaInvitationsPage,
} from "../types";

/** ProblemDetails `title` from an axios error, falling back to `fallback`. */
export function problemTitleOf(error: unknown, fallback: string): string {
  const err = error as
    | {
        response?: { data?: { title?: string; message?: string } };
        message?: string;
      }
    | undefined;
  return err?.response?.data?.title ?? err?.response?.data?.message ?? err?.message ?? fallback;
}

/** QA invitations API (`/api/qa-invitations`, admin only). */
export const qaInvitationService = {
  /** `GET /api/qa-invitations?search=&page=&pageSize=` — newest first. */
  async getQaInvitations(params?: GetQaInvitationsParams): Promise<QaInvitationsPage> {
    const { data } = await api.get<QaInvitationsPage>("/api/qa-invitations", {
      params: {
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.page !== undefined ? { page: params.page } : {}),
        ...(params?.pageSize !== undefined ? { pageSize: params.pageSize } : {}),
      },
    });
    return data;
  },

  /** `POST /api/qa-invitations` — sends a new invitation (201). */
  async sendQaInvitation(payload: CreateQaInvitationRequest): Promise<QaInvitationRow> {
    const { data } = await api.post<QaInvitationRow>("/api/qa-invitations", payload);
    return data;
  },

  /** `POST /api/qa-invitations/{id}/resend` — creates a fresh invitation row. */
  async resendQaInvitation(id: number): Promise<QaInvitationRow> {
    const { data } = await api.post<QaInvitationRow>(`/api/qa-invitations/${id}/resend`);
    return data;
  },

  /** `POST /api/qa-invitations/{id}/revoke` — revokes a live pending invitation. */
  async revokeQaInvitation(id: number): Promise<QaInvitationRow> {
    const { data } = await api.post<QaInvitationRow>(`/api/qa-invitations/${id}/revoke`);
    return data;
  },
};

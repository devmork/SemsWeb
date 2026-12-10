import type { PagedResult } from "@/shared/types/pagination";

/** Wire status from `QaInvitationResponse` (`expired` is computed server-side). */
export type QaInvitationStatus = "pending" | "accepted" | "expired" | "revoked";

/** Mirrors `SemsApi.DTO.QaInvitation.QaInvitationResponse` (camelCase on the wire). */
export interface QaInvitationRow {
  id: number;
  email: string;
  status: QaInvitationStatus;
  expiresAtUtc: string;
  createdAtUtc: string;
  invitedByUserId: number;
  invitedByEmail: string | null;
}

export interface GetQaInvitationsParams {
  search?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

export type QaInvitationsPage = PagedResult<QaInvitationRow>;

export interface CreateQaInvitationRequest {
  email: string;
}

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

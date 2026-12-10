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

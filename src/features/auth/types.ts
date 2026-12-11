export interface LoginSearch {
  error?: string | undefined;
}

export interface AcceptQaInvitationSearch {
  token?: string | undefined;
  error?: string | undefined;
}

export type QaInvitationValidationStatus =
  | "valid"
  | "expired"
  | "revoked"
  | "accepted"
  | "not_found";

/** `GET /api/qa-invitations/validate` payload (200 for every token state). */
export interface QaInvitationValidation {
  status: QaInvitationValidationStatus;
  email: string | null;
  expiresAtUtc: string | null;
}

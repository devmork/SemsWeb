import { isAxiosError } from "axios";
import { api, API_BASE_URL, refreshSession, tokenStore } from "@/shared/api/client";
import { useAuthStore } from "../stores/auth.store";
import type {
  StudentProfile,
  StudentProfileSubject,
  StudentProfileTeacher,
  UserResponse,
  UserRole,
} from "@/shared/types/user";
import type { QaInvitationValidation } from "../types";

const USER_ROLES: readonly UserRole[] = ["admin", "qa", "student"];

function toUserRole(value: string | null): UserRole | null {
  const normalized = value?.toLowerCase();
  return USER_ROLES.find((role) => role === normalized) ?? null;
}

// ---- API transport shapes (mirror SemsApi.DTO.Authentication) --------------

type ApiStudentProfileTeacher = {
  teacherId: number;
  employeeNumber: string | null;
  fullName: string;
};

type ApiStudentProfileSubject = {
  subjectOfferingId: number;
  subjectId: number;
  subjectCode: string;
  subjectDescription: string;
  gradeLevel: string;
  section: string;
  schoolYear: string;
  term: number;
  teacher: ApiStudentProfileTeacher | null;
  enrollmentStatus: string;
};

type ApiStudentProfile = {
  studentId: number;
  studentNumber: string;
  gradeLevel: string | null;
  section: string | null;
  schoolYear: string | null;
  term: number | null;
  status: string;
  subjects: ApiStudentProfileSubject[];
};

type ApiUserResponse = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  pictureUrl: string | null;
  role: string | null;
  mustChangePassword: boolean;
  studentProfile: ApiStudentProfile | null;
};

function toTeacher(dto: ApiStudentProfileTeacher | null): StudentProfileTeacher | null {
  if (!dto) return null;
  return {
    teacherId: dto.teacherId,
    employeeNumber: dto.employeeNumber,
    fullName: dto.fullName,
  };
}

function toSubject(dto: ApiStudentProfileSubject): StudentProfileSubject {
  return {
    subjectOfferingId: dto.subjectOfferingId,
    subjectId: dto.subjectId,
    subjectCode: dto.subjectCode,
    subjectDescription: dto.subjectDescription,
    gradeLevel: dto.gradeLevel,
    section: dto.section,
    schoolYear: dto.schoolYear,
    term: dto.term,
    teacher: toTeacher(dto.teacher),
    enrollmentStatus: dto.enrollmentStatus,
  };
}

function toStudentProfile(dto: ApiStudentProfile | null): StudentProfile | null {
  if (!dto) return null;
  return {
    studentId: dto.studentId,
    studentNumber: dto.studentNumber,
    gradeLevel: dto.gradeLevel,
    section: dto.section,
    schoolYear: dto.schoolYear,
    term: dto.term,
    status: dto.status,
    subjects: (dto.subjects ?? []).map(toSubject),
  };
}

/** Maps the API user payload onto the frontend session model. */
export function toAuthUser(user: ApiUserResponse): UserResponse {
  // The API may omit names entirely (accounts without a Student/Teacher
  // profile) — never let "undefined" leak into the UI; fall back to the
  // email local part, then a generic label.
  const fromParts = [user.firstName, user.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();
  const fromEmail = user.email
    ?.split("@")[0]
    ?.replace(/[._-]+/g, " ")
    .trim();
  return {
    id: user.id,
    name: user.fullName?.trim() || fromParts || fromEmail || "User",
    email: user.email,
    role: toUserRole(user.role),
    pictureUrl: user.pictureUrl,
    mustChangePassword: user.mustChangePassword,
    studentProfile: toStudentProfile(user.studentProfile),
  };
}

/** Rotates the session tokens so freshly granted roles take effect; resolves false when there is no refreshable session. */
export function refreshAuthSession(): Promise<boolean> {
  return refreshSession();
}

export async function fetchCurrentUser(): Promise<UserResponse | null> {
  try {
    const { data } = await api.get<ApiUserResponse>("/api/auth/me", {
      skipAuthRedirect: true,
    });
    return toAuthUser(data);
  } catch {
    return null;
  }
}

export function startGoogleSignIn(returnUrl = "/") {
  const url = new URL("/api/auth/google/signin", API_BASE_URL);
  url.searchParams.set("returnUrl", returnUrl);
  window.location.assign(url.toString());
}

/**
 * Validates a QA invitation token (public endpoint: 200 for every token
 * state). `skipAuthRedirect` prevents a stale-token 401-refresh loop.
 */
export async function validateQaInvitation(
  token: string,
): Promise<QaInvitationValidation> {
  const { data } = await api.get<QaInvitationValidation>(
    "/api/qa-invitations/validate",
    { params: { token }, skipAuthRedirect: true },
  );
  return data;
}

/**
 * Accepts a QA invitation from the current password session
 * (`POST /api/qa-invitations/accept`). Requires a live session, so no
 * `skipAuthRedirect` — the backend resolves the session user's email from
 * the JWT and matches it against the invitation. Resolves on 200; rejects
 * with the ProblemDetails error (whose `code`/`title` the caller maps via
 * `ACCEPT_ERROR_MESSAGES`) on failure, leaving the invitation pending.
 */
export async function acceptQaInvitation(token: string): Promise<void> {
  await api.post("/api/qa-invitations/accept", { token });
}

type TokenPayload = {
  accessToken: string;
  refreshToken: string;
  accessExpiresAtUtc: string;
  refreshExpiresAtUtc: string;
};

// ---- Password (school ID) sign-in -----------------------------------------

/** Rejection codes emitted by `POST /api/auth/login` (see SemsApi's SignInRejectedException). */
const PASSWORD_LOGIN_ERROR_CODES = [
  "student_account_not_found",
  "account_inactive",
  "invalid_credentials",
  "account_locked",
] as const;

export type PasswordLoginErrorCode =
  | (typeof PASSWORD_LOGIN_ERROR_CODES)[number]
  | "unknown_error";

export type PasswordLoginResult =
  | { ok: true; user: UserResponse }
  | { ok: false; code: PasswordLoginErrorCode };

function passwordLoginErrorCode(error: unknown): PasswordLoginErrorCode {
  if (isAxiosError(error)) {
    const data: unknown = error.response?.data;
    const code =
      typeof data === "object" && data !== null && "code" in data
        ? (data as { code?: unknown }).code
        : undefined;
    if (
      typeof code === "string" &&
      (PASSWORD_LOGIN_ERROR_CODES as readonly string[]).includes(code)
    ) {
      return code as PasswordLoginErrorCode;
    }
  }
  return "unknown_error";
}

/**
 * Signs in a provisioned student with their school ID and password. The token
 * pair is stored exactly like the Google flow, then the user profile is loaded
 * so the session restores without another round-trip.
 */
export async function loginWithPassword(
  idNumber: string,
  password: string,
): Promise<PasswordLoginResult> {
  try {
    const { data } = await api.post<TokenPayload>(
      "/api/auth/login",
      { studentNumber: idNumber, password },
      { skipAuthRedirect: true },
    );
    tokenStore.set({ accessToken: data.accessToken, refreshToken: data.refreshToken });

    const user = await fetchCurrentUser();
    if (!user) {
      tokenStore.clear();
      return { ok: false, code: "unknown_error" };
    }

    useAuthStore.getState().setUser(user);
    return { ok: true, user };
  } catch (error) {
    return { ok: false, code: passwordLoginErrorCode(error) };
  }
}

export type PasswordResetEligibility = {
  emailMatches: boolean;
  eligible: boolean;
};

/** Real-time email check for the forgot-password form (green/red field feedback). */
export async function checkPasswordResetEligibility(
  email: string,
): Promise<PasswordResetEligibility> {
  const { data } = await api.post<PasswordResetEligibility>(
    "/api/auth/password-reset-eligibility",
    { email },
    { skipAuthRedirect: true },
  );
  return data;
}

export async function requestPasswordReset(email: string) {
  await api.post("/api/auth/password-resets", { email }, { skipAuthRedirect: true });
}

export async function verifyPasswordReset(email: string, code: string): Promise<string> {
  const { data } = await api.post<{ resetSession: string }>(
    "/api/auth/password-reset-verifications", { email, code }, { skipAuthRedirect: true },
  );
  return data.resetSession;
}

export async function completePasswordReset(resetSession: string, newPassword: string): Promise<void> {
  await api.post("/api/auth/password-reset-completions", { resetSession, newPassword }, { skipAuthRedirect: true });
}

/** Sets a password from the emailed, single-use student setup link. */
export async function completeStudentPasswordSetup(token: string, newPassword: string): Promise<void> {
  await api.post("/api/auth/password-setups", { token, newPassword }, { skipAuthRedirect: true });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.post("/api/auth/change-password", { currentPassword, newPassword });
}

/** Returns the readable validation detail emitted by the API, when available. */
export function passwordResetErrorMessage(error: unknown): string | null {
  if (!isAxiosError(error)) return error instanceof Error ? error.message || null : null;
  const data: unknown = error.response?.data;
  if (!data || typeof data !== "object") return null;
  const problem = data as { detail?: unknown; title?: unknown; errors?: unknown };
  if (typeof problem.detail === "string" && problem.detail.trim()) return problem.detail;
  if (problem.errors && typeof problem.errors === "object") {
    const messages = Object.values(problem.errors as Record<string, unknown>)
      .flatMap((value) => Array.isArray(value) ? value : [value])
      .filter((value): value is string => typeof value === "string");
    if (messages.length) return messages.join(" ");
  }
  if (typeof problem.title === "string" && problem.title.trim()) return problem.title;
  return error.message || null;
}

/** Redeems the one-time code the callback appended to the URL for a token pair. */
export async function exchangeSignInCode(code: string): Promise<boolean> {
  try {
    const { data } = await api.post<TokenPayload>(
      "/api/auth/exchange",
      { code },
      { skipAuthRedirect: true },
    );
    tokenStore.set({ accessToken: data.accessToken, refreshToken: data.refreshToken });
    return true;
  } catch {
    return false;
  }
}

/**
 * Handles the post-Google-login redirect: exchanges `?code=...`, stores the
 * tokens, and strips the code from the URL so it cannot be replayed or shared.
 *
 * Returns "none" when there is nothing to accept, "ok" on success, and
 * "failed" when a code was present but could not be redeemed.
 */
export async function acceptAuthRedirect(): Promise<"none" | "ok" | "failed"> {
  const params = new URLSearchParams(window.location.search);
  const code = params.get("code");
  if (!code) return "none";

  const ok = await exchangeSignInCode(code);

  params.delete("code");
  const query = params.toString();
  window.history.replaceState(
    null,
    "",
    window.location.pathname +
      (query ? `?${query}` : "") +
      window.location.hash,
  );

  return ok ? "ok" : "failed";
}

export async function logout(): Promise<void> {
  const refreshToken = tokenStore.getRefreshToken();
  try {
    if (refreshToken) {
      await api.post("/api/auth/logout", { refreshToken }, { skipAuthRedirect: true });
    }
  } finally {
    tokenStore.clear();
    useAuthStore.getState().clearUser();
  }
}

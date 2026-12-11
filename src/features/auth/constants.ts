import type { PasswordLoginErrorCode } from "./services/authService";

export const SCHOOL_EMAIL_DOMAIN = "dmc.edu.ph";
export const SYSTEM_NAME = "School Evaluation Management System";

const ACCOUNT_INACTIVE_MESSAGE =
  "Your account is inactive. Contact the administrator.";

// Keys match the ?error= values the backend redirects with
export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  domain_not_allowed: `Please sign in with your official school account (@${SCHOOL_EMAIL_DOMAIN}).`,
  email_not_verified: "Your Google email address is not verified.",
  account_conflict:
    "This email is already linked to another Google account. Contact the administrator.",
  account_inactive: ACCOUNT_INACTIVE_MESSAGE,
  google_auth_failed:
    "Google sign-in was cancelled or failed. Please try again.",
  signin_expired:
    "Your sign-in link expired or was already used. Please sign in again.",
};

/** Dialog shown for the `student_account_not_found` Google sign-in rejection. */
export const STUDENT_ACCOUNT_NOT_FOUND_DIALOG = {
  title: "No account with this email exists.",
  description: "Ask an administrator to create your account.",
} as const;

/** Messages for password sign-in rejections from `POST /api/auth/login`. */
export const PASSWORD_SIGNIN_ERROR_MESSAGES: Record<
  PasswordLoginErrorCode,
  string
> = {
  student_account_not_found:
    "No student account was found for that ID number. Ask an administrator to create your account.",
  account_inactive: ACCOUNT_INACTIVE_MESSAGE,
  invalid_credentials: "Incorrect ID number or password. Please try again.",
  account_locked:
    "Too many unsuccessful sign-in attempts. Your account is temporarily locked. Please try again later.",
  unknown_error: "We couldn't sign you in. Please try again.",
};

export const ACCEPT_ERROR_FALLBACK_MESSAGE =
  "Something went wrong while accepting this invitation. Please try again.";

/**
 * Messages for QA-invitation acceptance failures, keyed by the `?error=` codes
 * the Google callback redirects back with (§7.4 of the EA-52 spec). `{email}`
 * is replaced with the invited email where the validation payload has one.
 */
export const ACCEPT_ERROR_MESSAGES: Record<string, string> = {
  invitation_email_mismatch:
    "You signed in with a different Google account. This invitation was sent to {email}. Please continue with Google using that account.",
  invitation_not_found: "This invitation link is invalid.",
  already_qa: "This account already has the QA role.",
  already_admin: "This account already has the Admin role.",
  invitation_already_accepted: "This invitation has already been accepted.",
  invitation_not_active: "This invitation is no longer valid.",
  account_conflict:
    "This email is already linked to another Google account. Contact the administrator.",
  account_inactive: ACCOUNT_INACTIVE_MESSAGE,
  domain_not_allowed: `Please sign in with your official school account (@${SCHOOL_EMAIL_DOMAIN}).`,
  email_not_verified: "Your Google email address is not verified.",
  google_auth_failed:
    "Google sign-in was cancelled or failed. Please try again.",
  signin_expired:
    "Your sign-in link expired or was already used. Please try again.",
};

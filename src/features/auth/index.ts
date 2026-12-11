export { AuthLayout } from "./components/AuthLayout";
export { LoginCard } from "./components/LoginCard";
export { AcceptQaInvitationCard } from "./components/AcceptQaInvitationCard";
export { SetStudentPasswordCard } from "./components/SetStudentPasswordCard";
export { GoogleIcon } from "./components/GoogleIcon";

export {
  startGoogleSignIn, logout, fetchCurrentUser, acceptAuthRedirect, exchangeSignInCode,
  changePassword, passwordResetErrorMessage, validateQaInvitation, acceptQaInvitation,
  completeStudentPasswordSetup,
} from "./services/authService";

export { restoreSession, requireAuth, requireRole, redirectIfAuthenticated } from "./guards";
export { useAuthStore } from "./stores/auth.store";
export { useRoleNavigation } from "./hooks/useRoleNavigation";
export { useChangePassword } from "./hooks/useChangePassword";
export { useQaInvitationValidation } from "./hooks/useQaInvitationValidation";
export { isPasswordPolicyValid, PASSWORD_POLICY_MESSAGE } from "./passwordPolicy";

export type { AcceptQaInvitationSearch, LoginSearch, QaInvitationValidation } from "./types";

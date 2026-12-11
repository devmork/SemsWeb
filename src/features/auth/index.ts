export { AuthLayout } from "./components/AuthLayout";
export { LoginCard } from "./components/LoginCard";
export { AcceptQaInvitationCard } from "./components/AcceptQaInvitationCard";
export { GoogleIcon } from "./components/GoogleIcon";

export {
  startGoogleSignIn,
  logout,
  fetchCurrentUser,
  acceptAuthRedirect,
  exchangeSignInCode,
  validateQaInvitation,
  acceptQaInvitation,
} from "./services/authService";

export {
  restoreSession,
  requireAuth,
  requireRole,
  redirectIfAuthenticated,
} from "./guards";

export { useAuthStore } from "./stores/auth.store";
export { useRoleNavigation } from "./hooks/useRoleNavigation";
export { useQaInvitationValidation } from "./hooks/useQaInvitationValidation";

export type {
  AcceptQaInvitationSearch,
  LoginSearch,
  QaInvitationValidation,
} from "./types";

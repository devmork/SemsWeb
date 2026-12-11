import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { homePathFor } from "@/shared/lib/home";
import { AuthLayout } from "./AuthLayout";
import { GoogleIcon } from "./GoogleIcon";
import {
  ACCEPT_ERROR_FALLBACK_MESSAGE,
  ACCEPT_ERROR_MESSAGES,
  SYSTEM_NAME,
} from "../constants";
import { restoreSession } from "../guards";
import { useQaInvitationValidation } from "../hooks/useQaInvitationValidation";
import {
  acceptAuthRedirect,
  acceptQaInvitation,
  fetchCurrentUser,
  logout,
  refreshAuthSession,
  startGoogleSignIn,
} from "../services/authService";
import { useAuthStore } from "../stores/auth.store";

interface AcceptQaInvitationCardProps {
  token?: string | undefined;
  errorCode?: string | undefined;
}

function acceptErrorMessage(code: string, invitedEmail: string | null): string {
  const template = ACCEPT_ERROR_MESSAGES[code] ?? ACCEPT_ERROR_FALLBACK_MESSAGE;
  return template.replace("{email}", invitedEmail ?? "the invited email");
}

/**
 * Maps a failed session-accept call to a display message: the ProblemDetails
 * `code` through `ACCEPT_ERROR_MESSAGES` when known, else its `title`, else
 * the generic fallback. The invitation stays pending on any failure.
 */
function acceptFailureMessage(error: unknown, invitedEmail: string | null): string {
  const data = (
    error as
      | { response?: { data?: { code?: unknown; title?: unknown } } }
      | undefined
  )?.response?.data;
  if (typeof data?.code === "string" && data.code in ACCEPT_ERROR_MESSAGES) {
    return acceptErrorMessage(data.code, invitedEmail);
  }
  if (typeof data?.title === "string" && data.title.trim()) {
    return data.title;
  }
  return ACCEPT_ERROR_FALLBACK_MESSAGE;
}

export function AcceptQaInvitationCard({
  token,
  errorCode,
}: AcceptQaInvitationCardProps) {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const validation = useQaInvitationValidation(token);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [exchangeFailed, setExchangeFailed] = useState(false);
  const [googleAccepted, setGoogleAccepted] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const [acceptError, setAcceptError] = useState<string | null>(null);
  const didBootstrap = useRef(false);
  const didAutoRestart = useRef(false);

  // On mount: redeem a post-Google `?code=` if present, then restore the
  // session. A just-exchanged code yields a fresh token, so refetch the user
  // (and rotate via refreshAuthSession) instead of trusting any cached session.
  useEffect(() => {
    if (didBootstrap.current) return;
    didBootstrap.current = true;

    void (async () => {
      const exchange = await acceptAuthRedirect();
      if (exchange === "failed") {
        setExchangeFailed(true);
      } else if (exchange === "ok") {
        await refreshAuthSession();
        const freshUser = await fetchCurrentUser();
        if (freshUser) {
          setUser(freshUser);
          if (freshUser.role === "qa") setGoogleAccepted(true);
        } else {
          await restoreSession();
        }
      } else {
        await restoreSession();
      }
      setIsBootstrapping(false);
    })();
  }, [setUser]);

  // Post-Google success: strip the single-use token from the URL, briefly
  // show the success card, then land on the QA home.
  useEffect(() => {
    if (!googleAccepted) return;

    const params = new URLSearchParams(window.location.search);
    params.delete("token");
    params.delete("error");
    const query = params.toString();
    window.history.replaceState(
      null,
      "",
      window.location.pathname + (query ? `?${query}` : "") + window.location.hash,
    );

    const timer = window.setTimeout(() => {
      window.location.assign(homePathFor("qa"));
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [googleAccepted]);

  const status = validation.data?.status;
  const invitedEmail = validation.data?.email ?? null;
  const effectiveErrorCode = errorCode ?? (exchangeFailed ? "signin_expired" : undefined);
  // A callback `?error=` code (e.g. invitation_not_active) collapses several
  // token states into one code, so it may only preempt rendering while the
  // invitation is valid (retry with the invited account) or unknown. Once
  // validation resolves a concrete non-valid state, that state's own branch
  // below renders its distinct message and the generic code is suppressed.
  const errorPreempts =
    status === "valid" || !status || validation.isError;
  const layoutErrorCode =
    effectiveErrorCode && errorPreempts ? effectiveErrorCode : undefined;

  // #57: signed in with a different email than the invitation's — sign out
  // and restart Google sign-in exactly once. Never auto-restart when an
  // `error` param is present (callback bounce from a wrong-account Google
  // attempt): that guard breaks the restart loop (§8.4 of the spec notes).
  useEffect(() => {
    if (didAutoRestart.current) return;
    if (isBootstrapping || effectiveErrorCode || !token) return;
    if (status !== "valid" || !user || !invitedEmail) return;
    if (user.email.toLowerCase() === invitedEmail.toLowerCase()) return;

    didAutoRestart.current = true;
    void (async () => {
      try {
        await logout();
      } finally {
        startGoogleSignIn(
          "/accept-qa-invitation?token=" + encodeURIComponent(token),
        );
      }
    })();
  }, [effectiveErrorCode, invitedEmail, isBootstrapping, status, token, user]);

  // #57: accept from the current password session when its email matches the
  // invitation. Success sequence: refresh the session (fresh role claims) →
  // refetch the user → setUser → navigate to the QA home.
  const handleAcceptInvitation = async () => {
    if (!token || isAccepting) return;
    setIsAccepting(true);
    setAcceptError(null);
    try {
      await acceptQaInvitation(token);
      await refreshAuthSession();
      const freshUser = await fetchCurrentUser();
      if (!freshUser) {
        setAcceptError(ACCEPT_ERROR_FALLBACK_MESSAGE);
        return;
      }
      setUser(freshUser);
      if (freshUser.role !== "qa") {
        setAcceptError(ACCEPT_ERROR_FALLBACK_MESSAGE);
        return;
      }
      window.location.assign(homePathFor("qa"));
    } catch (error) {
      setAcceptError(acceptFailureMessage(error, invitedEmail));
    } finally {
      setIsAccepting(false);
    }
  };

  const continueWithGoogle = () => {
    if (!token) return;
    startGoogleSignIn(
      "/accept-qa-invitation?token=" + encodeURIComponent(token),
    );
  };

  const googleButton = (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      onClick={continueWithGoogle}>
      <GoogleIcon data-icon="inline-start" />
      Continue with Google
    </Button>
  );

  let body: ReactNode;

  if (googleAccepted) {
    body = (
      <p role="status" className="text-sm text-muted-foreground">
        Your QA invitation has been accepted. Taking you to the QA home…
      </p>
    );
  } else if (isBootstrapping || (token && validation.isPending)) {
    body = (
      <p role="status" className="text-sm text-muted-foreground">
        Checking your invitation…
      </p>
    );
  } else if (effectiveErrorCode && errorPreempts) {
    body =
      status === "valid" ? (
        <>
          <p className="text-sm text-muted-foreground">
            {invitedEmail
              ? `This invitation was sent to ${invitedEmail}.`
              : "This invitation is still valid."}{" "}
            Please try again with that Google account.
          </p>
          {googleButton}
        </>
      ) : (
        <p className="text-sm text-muted-foreground">
          This invitation link is invalid. Please check the link in your
          email, or ask an administrator for a new invitation.
        </p>
      );
  } else if (!token || validation.isError || status === "not_found" || !status) {
    body = (
      <p className="text-sm text-muted-foreground">
        This invitation link is invalid. Please check the link in your email,
        or ask an administrator for a new invitation.
      </p>
    );
  } else if (status === "expired") {
    body = (
      <p className="text-sm text-muted-foreground">
        This invitation has expired. Please ask an administrator to send you a
        new invitation.
      </p>
    );
  } else if (status === "revoked") {
    body = (
      <p className="text-sm text-muted-foreground">
        This invitation was revoked. Please ask an administrator for a new
        invitation.
      </p>
    );
  } else if (status === "accepted") {
    body = (
      <>
        <p className="text-sm text-muted-foreground">
          This invitation has already been accepted.
        </p>
        {user ? (
          <Button
            type="button"
            size="lg"
            className="w-full"
            onClick={() => window.location.assign(homePathFor(user.role))}>
            {user.role === "qa" ? "Go to QA home" : "Go to home"}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        ) : null}
      </>
    );
  } else if (
    user &&
    invitedEmail &&
    user.email.toLowerCase() === invitedEmail.toLowerCase()
  ) {
    // status === "valid", authenticated with the invited email (#57
    // password-session accept). No registration/password form is offered:
    // invitees without an account use the Google path below.
    body = (
      <>
        <p className="text-sm text-muted-foreground">
          This invitation was sent to {invitedEmail}. Accept it with your
          current account?
        </p>
        {acceptError ? (
          <p role="alert" className="text-sm text-destructive">
            {acceptError}
          </p>
        ) : null}
        <Button
          type="button"
          size="lg"
          className="w-full"
          disabled={isAccepting}
          onClick={() => void handleAcceptInvitation()}>
          {isAccepting ? "Accepting…" : "Accept invitation"}
        </Button>
      </>
    );
  } else if (
    user &&
    invitedEmail &&
    user.email.toLowerCase() !== invitedEmail.toLowerCase()
  ) {
    // status === "valid", authenticated with a different email (#57): the
    // effect above signs out and restarts Google exactly once.
    body = (
      <p role="status" className="text-sm text-muted-foreground">
        Signing you out so you can continue with Google using {invitedEmail}…
      </p>
    );
  } else {
    // status === "valid", unauthenticated: the #56 Google path.
    body = (
      <>
        <p className="text-sm text-muted-foreground">
          {invitedEmail
            ? `This invitation was sent to ${invitedEmail}. Continue with Google using that account to accept it.`
            : "Continue with Google to accept this invitation."}
        </p>
        {googleButton}
      </>
    );
  }

  return (
    <AuthLayout
      title="Accept QA invitation"
      description={SYSTEM_NAME}
      error={
        layoutErrorCode && !googleAccepted
          ? acceptErrorMessage(layoutErrorCode, invitedEmail)
          : null
      }>
      <div className="flex flex-col gap-6">{body}</div>
    </AuthLayout>
  );
}

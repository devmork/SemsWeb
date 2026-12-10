import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { refreshSession } from "@/shared/api/client";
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
  fetchCurrentUser,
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
  const didBootstrap = useRef(false);

  // On mount: redeem a post-Google `?code=` if present, then restore the
  // session. A just-exchanged code yields a fresh token, so refetch the user
  // (and rotate via refreshSession) instead of trusting any cached session.
  useEffect(() => {
    if (didBootstrap.current) return;
    didBootstrap.current = true;

    void (async () => {
      const exchange = await acceptAuthRedirect();
      if (exchange === "failed") {
        setExchangeFailed(true);
      } else if (exchange === "ok") {
        await refreshSession();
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
  } else if (effectiveErrorCode) {
    body = (
      <>
        {status === "valid" ? (
          <p className="text-sm text-muted-foreground">
            {invitedEmail
              ? `This invitation was sent to ${invitedEmail}.`
              : "This invitation is still valid."}{" "}
            Please try again with that Google account.
          </p>
        ) : null}
        {status === "valid" ? googleButton : null}
      </>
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
  } else {
    // status === "valid"
    //
    // #57 seam: the password-session branches insert here — valid +
    // authenticated with a matching session email renders "Accept
    // invitation" (session accept call), and a mismatched session email
    // auto-signs-out and restarts Google exactly once. #56 (this ticket)
    // is the Google path only, so both cases fall through to it for now.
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
        effectiveErrorCode && !googleAccepted
          ? acceptErrorMessage(effectiveErrorCode, invitedEmail)
          : null
      }>
      <div className="flex flex-col gap-6">{body}</div>
    </AuthLayout>
  );
}

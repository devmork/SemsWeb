import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Separator } from "@/components/ui/separator";
import { AuthLayout } from "./AuthLayout";
import { GoogleIcon } from "./GoogleIcon";
import {
  LOGIN_ERROR_MESSAGES,
  STUDENT_ACCOUNT_NOT_FOUND_DIALOG,
  SYSTEM_NAME,
} from "../constants";
import { useCredentialForm } from "../hooks/useCredentialForm";
import { usePasswordReset } from "../hooks/usePasswordReset";
import {
  checkPasswordResetEligibility,
  passwordResetErrorMessage,
  startGoogleSignIn,
  type PasswordResetEligibility,
} from "../services/authService";
import { isPasswordPolicyValid, PASSWORD_POLICY_MESSAGE } from "../passwordPolicy";

type FieldMatchState = "idle" | "ok" | "bad";

/** Green glow for a matched field, red glow for a checked-but-unmatched field. */
function fieldGlowClass(state: FieldMatchState): string | undefined {
  if (state === "ok") return "border-green-500 ring-2 ring-green-500/30 focus-visible:border-green-500 focus-visible:ring-green-500/40";
  if (state === "bad") return "border-destructive ring-2 ring-destructive/20 focus-visible:border-destructive focus-visible:ring-destructive/40";
  return undefined;
}

interface LoginCardProps {
  errorCode?: string | undefined;
  /** Clears the `error` search param (owned by the login route). */
  onErrorDismiss?: (() => void) | undefined;
}

export function LoginCard({ errorCode, onErrorDismiss }: LoginCardProps) {
  const [passwordSetNotice] = useState(() => {
    const isSet = sessionStorage.getItem("sems.passwordSet") === "true";
    sessionStorage.removeItem("sems.passwordSet");
    return isSet;
  });
  const [passwordChangedNotice] = useState(() => {
    const changed = sessionStorage.getItem("sems.passwordChanged") === "true";
    sessionStorage.removeItem("sems.passwordChanged");
    return changed;
  });
  const form = useCredentialForm("login");
  const passwordReset = usePasswordReset();
  const [resetStep, setResetStep] = useState<"login" | "request" | "code" | "password">("login");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [resetSession, setResetSession] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [resetError, setResetError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [resetBusy, setResetBusy] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [eligibility, setEligibility] = useState<{ key: string; result: PasswordResetEligibility } | null>(null);
  const [eligibilityFailedKey, setEligibilityFailedKey] = useState<string | null>(null);
  const eligibilitySeq = useRef(0);
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);
  // Real-time eligibility: on every keystroke, once the email is syntactically
  // complete, ask the API whether it matches an active account (stale results dropped).
  useEffect(() => {
    const ready = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ready) {
      eligibilitySeq.current += 1;
      return;
    }
    const seq = (eligibilitySeq.current += 1);
    const key = email;
    void checkPasswordResetEligibility(email)
      .then((result) => {
        if (seq !== eligibilitySeq.current) return;
        setEligibility({ key, result });
        setEligibilityFailedKey(null);
      })
      .catch(() => {
        if (seq !== eligibilitySeq.current) return;
        setEligibilityFailedKey(key);
      });
  }, [email]);

  const eligibilityKey = email;
  const eligibilityForCurrent = eligibility?.key === eligibilityKey ? eligibility.result : null;
  const eligibilityReady = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const eligibilityFailed = eligibilityFailedKey === eligibilityKey;
  const eligibilityChecking = eligibilityReady && !eligibilityForCurrent && !eligibilityFailed;
  const emailFieldState: FieldMatchState = eligibilityForCurrent
    ? eligibilityForCurrent.emailMatches ? "ok" : "bad"
    : "idle";
  const resetEligible = eligibilityForCurrent?.eligible === true;

  const clearResetState = () => {
    setEmail("");
    setCode("");
    setResetSession("");
    setNewPassword("");
    setConfirmNewPassword("");
    setResetNotice("");
    setResetError("");
    setResendSeconds(0);
    eligibilitySeq.current += 1;
    setEligibility(null);
    setEligibilityFailedKey(null);
  };
  const runResetAction = async (action: () => Promise<void>, success?: string) => {
    setResetBusy(true);
    setResetError("");
    setResetNotice("");
    try {
      await action();
      if (success) setResetNotice(success);
    } catch (error) {
      setResetError(passwordResetErrorMessage(error) ?? "We couldn't complete that step. Check your details and try again.");
    } finally {
      setResetBusy(false);
    }
  };
  const [isDialogDismissed, setIsDialogDismissed] = useState(false);
  const isStudentAccountNotFound = errorCode === "student_account_not_found";
  const errorMessage =
    errorCode && !isStudentAccountNotFound
      ? (LOGIN_ERROR_MESSAGES[errorCode] ??
        LOGIN_ERROR_MESSAGES.google_auth_failed)
      : null;

  const handleDialogOk = () => {
    setIsDialogDismissed(true);
    onErrorDismiss?.();
  };

  // Only the OK button dismisses this dialog; ESC and outside clicks are
  // ignored so the message cannot be bypassed without acknowledging it.
  const handleDialogOpenChange = () => {};

  if (resetStep !== "login") {
    return (
      <AuthLayout
        title={
          resetStep === "request"
            ? "Reset your password"
            : resetStep === "code"
              ? "Check your email"
              : "Choose a password"
        }
        description={SYSTEM_NAME}>
        {resetStep === "request" ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void runResetAction(async () => {
                await passwordReset.request.mutateAsync({ email });
                setResetStep("code");
                setResendSeconds(60);
                setResetNotice(
                  "If the details match an active account, a verification code will be sent to the registered email.",
                );
              });
            }}>
            <p className="text-sm text-muted-foreground">
              Enter your registered email. If it matches an active account,
              we’ll send a verification code.
            </p>
            <label htmlFor="reset-email" className="text-sm font-medium">
              Registered email
            </label>
            <Input
              id="reset-email"
              name="email"
              required
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Registered email"
              className={fieldGlowClass(emailFieldState)}
              aria-invalid={emailFieldState === "bad" || undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {eligibilityFailed ? (
              <p role="status" className="text-sm text-muted-foreground">Couldn't verify the account right now. Check your connection and try again.</p>
            ) : eligibilityChecking ? (
              <p role="status" className="text-sm text-muted-foreground">Checking account…</p>
            ) : eligibilityForCurrent && resetEligible ? (
              <p role="status" className="text-sm text-green-700 dark:text-green-400">Account found. You can send the verification code.</p>
            ) : eligibilityForCurrent && !resetEligible ? (
              <p role="alert" className="text-sm text-destructive">No active account matches this email.</p>
            ) : null}
            <Button type="submit" disabled={resetBusy || !resetEligible}>{resetBusy ? "Sending…" : "Send verification code"}</Button>
          </form>
        ) : resetStep === "code" ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void runResetAction(async () => {
                setResetSession(await passwordReset.verify.mutateAsync({ email, code }));
                setResetStep("password");
              });
            }}>
            <p className="text-center text-sm text-muted-foreground">
              Code sent to{" "}
              <strong className="text-foreground">{email}</strong>
            </p>
            <div className="flex justify-center">
              <InputOTP
                maxLength={6}
                name="code"
                value={code}
                onChange={setCode}
                aria-label="One-time code">
                <InputOTPGroup>
                  {Array.from({ length: 6 }, (_, index) => (
                    <InputOTPSlot key={index} index={index} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <Button type="submit" disabled={resetBusy || code.length !== 6}>{resetBusy ? "Verifying…" : "Verify code"}</Button>
            <Button
              type="button"
              variant="outline"
              disabled={resetBusy || resendSeconds > 0}
              onClick={() => void runResetAction(async () => {
                await passwordReset.request.mutateAsync({ email });
                setCode("");
                setResetSession("");
                setResendSeconds(60);
                setResetNotice("If the details match an active account, a verification code will be sent to the registered email.");
              })}>
              {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend code"}
            </Button>
            <button
              type="button"
              className="self-center text-sm text-primary underline"
              onClick={() => {
                setCode("");
                setResetSession("");
                setResetStep("request");
              }}>
              Wrong email? Start again
            </button>
          </form>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void runResetAction(async () => {
                if (!isPasswordPolicyValid(newPassword)) {
                  throw new Error(PASSWORD_POLICY_MESSAGE);
                }
                if (newPassword !== confirmNewPassword) {
                  throw new Error("Passwords do not match.");
                }
                await passwordReset.complete.mutateAsync({ resetSession, newPassword });
                clearResetState();
                setResetStep("login");
                setResetNotice("Your password is set. You can now sign in.");
              });
            }}>
            <p className="text-sm text-muted-foreground">{PASSWORD_POLICY_MESSAGE}</p>
            <label htmlFor="reset-new-password" className="text-sm font-medium">
              New password
            </label>
            <Input
              id="reset-new-password"
              name="newPassword"
              required
              type="password"
              autoComplete="new-password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <label htmlFor="reset-confirm-password" className="text-sm font-medium">
              Confirm new password
            </label>
            <Input
              id="reset-confirm-password"
              name="confirmNewPassword"
              required
              type="password"
              autoComplete="new-password"
              placeholder="Confirm new password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
            />
            <Button type="submit" disabled={resetBusy}>{resetBusy ? "Saving…" : "Set password"}</Button>
          </form>
        )}
        {resetError ? <p role="alert" className="text-sm text-destructive">{resetError}</p> : null}
        {resetNotice ? <p role="status" className="text-sm text-muted-foreground">{resetNotice}</p> : null}
        {passwordSetNotice ? <p role="status" className="rounded-md border border-border bg-muted/50 p-3 text-sm text-muted-foreground">Your password is set. Sign in with your school ID and new password.</p> : null}
        {passwordChangedNotice ? <p role="status" className="rounded-md border border-border bg-muted/50 p-3 text-sm text-muted-foreground">Password changed. Sign in with your new password.</p> : null}
        <button
          type="button"
          className="self-center text-sm text-primary underline"
          onClick={() => {
            clearResetState();
            setResetStep("login");
          }}>
          Back to sign in
        </button>
      </AuthLayout>
    );
  }

  return (
    <>
      <AuthLayout
        title="Welcome back"
        description={SYSTEM_NAME}
        error={errorMessage}>
        <form onSubmit={form.submit} noValidate className="flex flex-col gap-6">
          <FieldGroup className="gap-5 [&_input]:min-w-0">
            <Field data-invalid={!!form.errors.idNumber}>
              <FieldLabel htmlFor={form.fieldProps("idNumber").id}>
                School ID
              </FieldLabel>
              <Input
                inputMode="text"
                autoComplete="username"
                placeholder="2023-0444"
                {...form.fieldProps("idNumber")}
              />
              {form.errors.idNumber ? (
                <FieldError {...form.errorProps("idNumber")} />
              ) : null}
            </Field>

            <Field data-invalid={!!form.errors.password}>
              <FieldLabel htmlFor={form.fieldProps("password").id}>
                Password
              </FieldLabel>
              <Input
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                {...form.fieldProps("password")}
              />
              {form.errors.password ? (
                <FieldError {...form.errorProps("password")} />
              ) : null}
            </Field>
            <button
              type="button"
              className="self-start text-sm text-primary underline"
              onClick={() => {
                clearResetState();
                setResetStep("request");
              }}>
              Forgot password?
            </button>
          </FieldGroup>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={form.isSubmitting}>
            {form.isSubmitting ? "Signing in…" : "Sign in"}
            <ArrowRight data-icon="inline-end" aria-hidden="true" />
          </Button>
        </form>

        {form.notice ? (
          <p
            role="status"
            className={`rounded-md border p-3 text-sm ${
              form.noticeTone === "error"
                ? "border-destructive bg-destructive/10 text-destructive"
                : "border-border bg-muted/50 text-muted-foreground"
            }`}>
            {form.notice}
          </p>
        ) : null}
        {resetNotice ? <p role="status" className="text-sm text-muted-foreground">{resetNotice}</p> : null}

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">or continue with</span>
          <Separator className="flex-1" />
        </div>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          onClick={() => startGoogleSignIn()}>
          <GoogleIcon data-icon="inline-start" />
          Continue with Google
        </Button>
      </AuthLayout>

      <Dialog
        open={isStudentAccountNotFound && !isDialogDismissed}
        onOpenChange={handleDialogOpenChange}>
        <DialogContent showCloseButton={false}>
          <DialogHeader>
            <DialogTitle>
              {STUDENT_ACCOUNT_NOT_FOUND_DIALOG.title}
            </DialogTitle>
            <DialogDescription>
              {STUDENT_ACCOUNT_NOT_FOUND_DIALOG.description}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-6">
            <Button type="button" onClick={handleDialogOk}>
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

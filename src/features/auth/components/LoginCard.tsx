import { useState } from "react";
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
import { Separator } from "@/components/ui/separator";
import { AuthLayout } from "./AuthLayout";
import { GoogleIcon } from "./GoogleIcon";
import {
  LOGIN_ERROR_MESSAGES,
  STUDENT_ACCOUNT_NOT_FOUND_DIALOG,
  SYSTEM_NAME,
} from "../constants";
import { useCredentialForm } from "../hooks/useCredentialForm";
import { startGoogleSignIn } from "../services/authService";

interface LoginCardProps {
  errorCode?: string | undefined;
  /** Clears the `error` search param (owned by the login route). */
  onErrorDismiss?: (() => void) | undefined;
}

export function LoginCard({ errorCode, onErrorDismiss }: LoginCardProps) {
  const form = useCredentialForm("login");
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
                ID number
              </FieldLabel>
              <Input
                inputMode="numeric"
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

/* eslint-disable react-refresh/only-export-components */
import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/features/auth";
import { logout, passwordResetErrorMessage, useChangePassword, isPasswordPolicyValid, PASSWORD_POLICY_MESSAGE } from "@/features/auth";
import { requireAuth } from "@/features/auth";

function ChangePasswordPage() {
  const navigate = useNavigate();
  const changePasswordMutation = useChangePassword();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }
    if (!isPasswordPolicyValid(newPassword)) {
      setError(PASSWORD_POLICY_MESSAGE);
      return;
    }
    setBusy(true);
    try {
      await changePasswordMutation.mutateAsync({ currentPassword, newPassword });
      await logout();
      sessionStorage.setItem("sems.passwordChanged", "true");
      await navigate({ to: "/login", replace: true });
    } catch (reason) {
      setError(passwordResetErrorMessage(reason) ?? "We couldn't change your password. Check your current password and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Choose a new password" description="Secure your SEMS account">
      <div role="alert" className="flex gap-3 rounded-md border border-warning/40 bg-warning/10 p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-warning" aria-hidden="true" />
        <p>Your current password must be replaced before you can continue to the portal.</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        <label htmlFor="current-password" className="text-sm font-medium">Current or default password</label>
        <Input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        <p className="text-sm text-muted-foreground">{PASSWORD_POLICY_MESSAGE}</p>
        <label htmlFor="new-password" className="text-sm font-medium">New password</label>
        <Input id="new-password" type="password" autoComplete="new-password" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        <label htmlFor="confirm-password" className="text-sm font-medium">Confirm new password</label>
        <Input id="confirm-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button type="submit" disabled={busy}>{busy ? "Changing password…" : "Set new password"}</Button>
      </form>
    </AuthLayout>
  );
}

export const Route = createFileRoute("/change-password")({
  beforeLoad: () => requireAuth(true),
  component: ChangePasswordPage,
});

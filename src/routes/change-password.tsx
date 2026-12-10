/* eslint-disable react-refresh/only-export-components */
import { useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "@/features/auth";
import { changePassword, logout, passwordResetErrorMessage } from "@/features/auth";
import { requireAuth } from "@/features/auth";

function ChangePasswordPage() {
  const navigate = useNavigate();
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
    if (newPassword.length < 8 || !(/[\p{Decimal_Number}]|[^\p{Letter}\p{Number}]/u.test(newPassword))) {
      setError("Use at least 8 characters and include at least one number or special character.");
      return;
    }
    setBusy(true);
    try {
      await changePassword(currentPassword, newPassword);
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
      <div role="alert" className="flex gap-3 rounded-md border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-600" aria-hidden="true" />
        <p>Your current password must be replaced before you can continue to the portal.</p>
      </div>
      <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        <label htmlFor="current-password" className="text-sm font-medium">Current or default password</label>
        <Input id="current-password" type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        <p className="text-sm text-muted-foreground">Use at least 8 characters and include at least one number or special character.</p>
        <label htmlFor="new-password" className="text-sm font-medium">New password</label>
        <Input id="new-password" type="password" autoComplete="new-password" required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
        <label htmlFor="confirm-password" className="text-sm font-medium">Confirm new password</label>
        <Input id="confirm-password" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
        {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
        <Button disabled={busy}>{busy ? "Changing password…" : "Set new password"}</Button>
      </form>
    </AuthLayout>
  );
}

export const Route = createFileRoute("/change-password")({
  beforeLoad: () => requireAuth(true),
  component: ChangePasswordPage,
});

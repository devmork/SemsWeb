import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthLayout } from "./AuthLayout";
import { PASSWORD_POLICY_MESSAGE, isPasswordPolicyValid } from "../passwordPolicy";
import { completeStudentPasswordSetup, logout, passwordResetErrorMessage } from "../services/authService";

export function SetStudentPasswordCard({ token }: { token?: string | undefined }) {
  const navigate = useNavigate();
  // Capture the token before the effect below strips it from the URL:
  // TanStack patches history.replaceState and re-renders this route with
  // token=undefined, so reading the prop on later renders would lose it.
  const [setupToken] = useState(() => token);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("token")) {
      params.delete("token");
      const remaining = params.toString();
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (remaining ? `?${remaining}` : "") + window.location.hash,
      );
    }
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!setupToken) {
      setError("This setup link is invalid. Ask an administrator to resend setup instructions.");
      return;
    }
    if (!isPasswordPolicyValid(password)) {
      setError(PASSWORD_POLICY_MESSAGE);
      return;
    }
    if (password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      await completeStudentPasswordSetup(setupToken, password);
      try {
        await logout();
      } catch {
        // logout clears local tokens in its finally block even when the API call fails
      }
      sessionStorage.setItem("sems.passwordSet", "true");
      await navigate({ to: "/login", replace: true });
    } catch (reason) {
      setError(passwordResetErrorMessage(reason) ?? "This setup link is invalid or expired. Ask an administrator to resend setup instructions.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Set your password" description="Choose a password for your SEMS account">
      {!setupToken ? (
        <p role="alert" className="text-sm text-destructive">
          This setup link is invalid. Ask an administrator to resend setup instructions.
        </p>
      ) : (
        <form className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
          <p className="text-sm text-muted-foreground">{PASSWORD_POLICY_MESSAGE}</p>
          <label htmlFor="setup-password" className="text-sm font-medium">New password</label>
          <Input
            id="setup-password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <label htmlFor="setup-password-confirm" className="text-sm font-medium">Confirm new password</label>
          <Input
            id="setup-password-confirm"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
          />
          {error ? <p role="alert" className="text-sm text-destructive">{error}</p> : null}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Setting password…" : "Set password"}
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}

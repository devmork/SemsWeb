import { useMutation } from "@tanstack/react-query";
import { completePasswordReset, requestPasswordReset, verifyPasswordReset } from "../services/authService";

/** TanStack mutations for password setup and recovery service calls. */
export function usePasswordReset() {
  const request = useMutation({
    mutationFn: ({ email }: { email: string }) => requestPasswordReset(email),
  });
  const verify = useMutation({
    mutationFn: ({ email, code }: { email: string; code: string }) =>
      verifyPasswordReset(email, code),
  });
  const complete = useMutation({
    mutationFn: ({ resetSession, newPassword }: { resetSession: string; newPassword: string }) =>
      completePasswordReset(resetSession, newPassword),
  });
  return { request, verify, complete };
}

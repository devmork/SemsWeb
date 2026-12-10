import { useMutation } from "@tanstack/react-query";
import {
  completePasswordReset,
  requestPasswordReset,
  verifyPasswordReset,
} from "../services/authService";

/** TanStack mutations for password setup and recovery service calls. */
export function usePasswordReset() {
  const request = useMutation({
    mutationFn: ({ studentNumber, email }: { studentNumber: string; email: string }) =>
      requestPasswordReset(studentNumber, email),
  });
  const verify = useMutation({
    mutationFn: ({ studentNumber, code }: { studentNumber: string; code: string }) =>
      verifyPasswordReset(studentNumber, code),
  });
  const complete = useMutation({
    mutationFn: ({ resetSession, newPassword }: { resetSession: string; newPassword: string }) =>
      completePasswordReset(resetSession, newPassword),
  });
  return { request, verify, complete };
}

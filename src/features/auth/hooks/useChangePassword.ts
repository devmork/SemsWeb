import { useMutation } from "@tanstack/react-query";
import { changePassword } from "../services/authService";

/** TanStack mutation for changing the signed-in user's password. */
export function useChangePassword() {
  return useMutation({
    mutationFn: ({ currentPassword, newPassword }: { currentPassword: string; newPassword: string }) =>
      changePassword(currentPassword, newPassword),
  });
}

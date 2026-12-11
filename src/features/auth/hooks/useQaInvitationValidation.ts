import { useQuery } from "@tanstack/react-query";
import { validateQaInvitation } from "../services/authService";

export const qaInvitationValidationQueryKey = [
  "qa-invitation-validation",
] as const;

export function useQaInvitationValidation(token: string | undefined) {
  return useQuery({
    queryKey: [...qaInvitationValidationQueryKey, token],
    queryFn: () => validateQaInvitation(token ?? ""),
    enabled: !!token,
  });
}

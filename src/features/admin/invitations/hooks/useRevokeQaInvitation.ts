import { useMutation, useQueryClient } from "@tanstack/react-query";
import { qaInvitationService } from "../services/qaInvitationService";
import { qaInvitationsQueryKey } from "./useQaInvitations";

export function useRevokeQaInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => qaInvitationService.revokeQaInvitation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qaInvitationsQueryKey });
    },
  });
}

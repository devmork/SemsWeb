import { useMutation, useQueryClient } from "@tanstack/react-query";
import { qaInvitationService } from "../services/qaInvitationService";
import { qaInvitationsQueryKey } from "./useQaInvitations";

export function useResendQaInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => qaInvitationService.resendQaInvitation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qaInvitationsQueryKey });
    },
  });
}

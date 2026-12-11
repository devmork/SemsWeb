import { useMutation, useQueryClient } from "@tanstack/react-query";
import { qaInvitationService } from "../services/qaInvitationService";
import { qaInvitationsQueryKey } from "./useQaInvitations";

export function useSendQaInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (email: string) => qaInvitationService.sendQaInvitation({ email }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: qaInvitationsQueryKey });
    },
  });
}

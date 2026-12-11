import { useQuery } from "@tanstack/react-query";
import { qaInvitationService } from "../services/qaInvitationService";
import type { GetQaInvitationsParams } from "../types";

export const qaInvitationsQueryKey = ["qa-invitations"] as const;

export function useQaInvitations(params?: GetQaInvitationsParams) {
  return useQuery({
    queryKey: [...qaInvitationsQueryKey, params?.search, params?.page, params?.pageSize],
    queryFn: () => qaInvitationService.getQaInvitations(params),
  });
}

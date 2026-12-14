import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionService } from "../services/sessionService";
import type {
  CreateSessionInput,
  PagedSessions,
  SessionPhase,
  UpdateSessionInput,
} from "../types";
import { resolveSessionPhase } from "../types";

export interface UseSessionsParams {
  formId?: number;
  schoolYear?: string;
  semester?: number;
  yearLevel?: number;
  phase?: SessionPhase;
  page?: number;
  pageSize?: number;
  /** When false the query stays idle (e.g. until a form is picked). */
  enabled?: boolean;
}

export const sessionKeys = {
  all: ["sessions"] as const,
  lists: () => [...sessionKeys.all, "list"] as const,
  list: (params?: UseSessionsParams) => [...sessionKeys.lists(), params] as const,
  detail: (id: number) => [...sessionKeys.all, "detail", id] as const,
};

export function useSessions(params?: UseSessionsParams) {
  const { enabled, ...apiParams } = params ?? {};
  return useQuery({
    queryKey: sessionKeys.list(params),
    queryFn: () => sessionService.getSessions(apiParams),
    enabled: enabled ?? true,
  });
}

export function useSession(id: number) {
  return useQuery({
    queryKey: sessionKeys.detail(id),
    queryFn: () => sessionService.getSession(id),
    enabled: id > 0,
  });
}

type Context = {
  previous: [readonly unknown[], PagedSessions | undefined][];
};

export function useCreateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateSessionInput) =>
      sessionService.createSession(input),
    // No optimistic insert: the created row needs server-side ids, titles and
    // a resolved phase, and the invalidation refetch lands immediately after.
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
    },
  });
}

export function useUpdateSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateSessionInput }) =>
      sessionService.updateSession(id, input),
    onMutate: async ({ id, input }) => {
      await queryClient.cancelQueries({ queryKey: sessionKeys.lists() });
      const previous = queryClient.getQueriesData<PagedSessions>({
        queryKey: sessionKeys.lists(),
      });
      queryClient.setQueriesData<PagedSessions>(
        { queryKey: sessionKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((s) =>
                  s.id === id
                    ? {
                        ...s,
                        ...input,
                        phase: resolveSessionPhase(
                          input.opensAtUtc,
                          input.closesAtUtc,
                        ),
                      }
                    : s,
                ),
              }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _input, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
    },
  });
}

export function useDeleteSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => sessionService.deleteSession(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: sessionKeys.lists() });
      const previous = queryClient.getQueriesData<PagedSessions>({
        queryKey: sessionKeys.lists(),
      });
      queryClient.setQueriesData<PagedSessions>(
        { queryKey: sessionKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.filter((s) => s.id !== id),
                meta: { ...old.meta, total: Math.max(0, old.meta.total - 1) },
              }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _id, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
    },
  });
}

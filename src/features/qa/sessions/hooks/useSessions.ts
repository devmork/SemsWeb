import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { sessionService } from "../services/sessionService";
import type {
  CreateSessionInput,
  PagedSessions,
  UpdateSessionInput,
} from "../types";
import { resolveSessionPhase } from "../types";

export const sessionKeys = {
  all: ["sessions"] as const,
  list: () => [...sessionKeys.all, "list"] as const,
  detail: (id: number) => [...sessionKeys.all, "detail", id] as const,
};

/**
 * Page 1 at the API's maximum page size. The list UI doesn't paginate yet,
 * and the default server page size is only 20 — asking for more up front
 * keeps the table complete for realistic QA data volumes.
 */
const LIST_PAGE_SIZE = 100;

export function useSessions() {
  return useQuery({
    queryKey: sessionKeys.list(),
    queryFn: () =>
      sessionService.getSessions({ page: 1, pageSize: LIST_PAGE_SIZE }),
  });
}

export function useSession(id: number) {
  return useQuery({
    queryKey: sessionKeys.detail(id),
    queryFn: () => sessionService.getSession(id),
    enabled: id > 0,
  });
}

type Context = { previous: PagedSessions | undefined };

function snapshot(queryClient: ReturnType<typeof useQueryClient>) {
  return queryClient.getQueryData<PagedSessions>(sessionKeys.list());
}

function rollback(
  queryClient: ReturnType<typeof useQueryClient>,
  ctx: Context | undefined,
) {
  if (ctx?.previous) {
    queryClient.setQueryData(sessionKeys.list(), ctx.previous);
  }
}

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
      await queryClient.cancelQueries({ queryKey: sessionKeys.list() });
      const previous = snapshot(queryClient);
      queryClient.setQueryData<PagedSessions>(sessionKeys.list(), (old) =>
        old
          ? {
              ...old,
              data: old.data.map((s) =>
                s.id === id
                  ? {
                      ...s,
                      ...input,
                      // Phase follows the window, exactly as the API resolves it.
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
    onError: (_err, _input, ctx) => rollback(queryClient, ctx),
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
      await queryClient.cancelQueries({ queryKey: sessionKeys.list() });
      const previous = snapshot(queryClient);
      queryClient.setQueryData<PagedSessions>(sessionKeys.list(), (old) =>
        old ? { ...old, data: old.data.filter((s) => s.id !== id) } : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _id, ctx) => rollback(queryClient, ctx),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: sessionKeys.all });
    },
  });
}

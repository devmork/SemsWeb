import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  evaluationTypeAdminService,
  type GetEvaluationTypesParams,
  type PagedEvaluationTypes,
} from "../services/evaluationTypeService";
import type {
  EvaluationType,
  CreateEvaluationTypeInput,
  UpdateEvaluationTypeInput,
} from "../types";

export const evaluationTypeKeys = {
  all: ["evaluation-types"] as const,
  lists: () => [...evaluationTypeKeys.all, "list"] as const,
  list: (params?: GetEvaluationTypesParams) =>
    [...evaluationTypeKeys.lists(), params] as const,
  detail: (id: number) => [...evaluationTypeKeys.all, "detail", id] as const,
};

export function useEvaluationTypes(params?: GetEvaluationTypesParams) {
  return useQuery({
    queryKey: evaluationTypeKeys.list(params),
    queryFn: () => evaluationTypeAdminService.getEvaluationTypes(params),
  });
}

type Context = {
  previous: [readonly unknown[], PagedEvaluationTypes | undefined][];
};

export function useCreateEvaluationType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateEvaluationTypeInput) =>
      evaluationTypeAdminService.createEvaluationType(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: evaluationTypeKeys.all });
      const previous = queryClient.getQueriesData<PagedEvaluationTypes>({
        queryKey: evaluationTypeKeys.lists(),
      });
      const optimistic: EvaluationType = {
        evaluationTypeId: -Date.now(),
        evaluationTypeName: input.evaluationTypeName,
        isActive: true,
      };
      queryClient.setQueriesData<PagedEvaluationTypes>(
        { queryKey: evaluationTypeKeys.lists() },
        (old) =>
          old
            ? { ...old, data: [...old.data, optimistic], meta: { ...old.meta, total: old.meta.total + 1 } }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _input, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: evaluationTypeKeys.all }),
  });
}

export function useUpdateEvaluationType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateEvaluationTypeInput) =>
      evaluationTypeAdminService.updateEvaluationType(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: evaluationTypeKeys.all });
      const previous = queryClient.getQueriesData<PagedEvaluationTypes>({
        queryKey: evaluationTypeKeys.lists(),
      });
      queryClient.setQueriesData<PagedEvaluationTypes>(
        { queryKey: evaluationTypeKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((t) =>
                  t.evaluationTypeId === input.evaluationTypeId
                    ? { ...t, evaluationTypeName: input.evaluationTypeName }
                    : t,
                ),
              }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _input, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: evaluationTypeKeys.all }),
  });
}

export function useActivateEvaluationType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      evaluationTypeAdminService.activateEvaluationType(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: evaluationTypeKeys.all });
      const previous = queryClient.getQueriesData<PagedEvaluationTypes>({
        queryKey: evaluationTypeKeys.lists(),
      });
      queryClient.setQueriesData<PagedEvaluationTypes>(
        { queryKey: evaluationTypeKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((t) =>
                  t.evaluationTypeId === id ? { ...t, isActive: true } : t,
                ),
              }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _id, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: evaluationTypeKeys.all }),
  });
}

export function useDeactivateEvaluationType() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) =>
      evaluationTypeAdminService.deactivateEvaluationType(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: evaluationTypeKeys.all });
      const previous = queryClient.getQueriesData<PagedEvaluationTypes>({
        queryKey: evaluationTypeKeys.lists(),
      });
      queryClient.setQueriesData<PagedEvaluationTypes>(
        { queryKey: evaluationTypeKeys.lists() },
        (old) =>
          old
            ? {
                ...old,
                data: old.data.map((t) =>
                  t.evaluationTypeId === id ? { ...t, isActive: false } : t,
                ),
              }
            : old,
      );
      return { previous } satisfies Context;
    },
    onError: (_err, _id, ctx) =>
      ctx?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data)),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: evaluationTypeKeys.all }),
  });
}

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formService, type GetFormsParams } from "../services/formService";
import type { CreateFormInput, UpdateFormInput } from "../types";

export const formKeys = {
  all: ["forms"] as const,
  lists: () => [...formKeys.all, "list"] as const,
  list: (params?: GetFormsParams) => [...formKeys.lists(), params] as const,
  detail: (id: number) => [...formKeys.all, "detail", id] as const,
};

export function useForms(params?: GetFormsParams) {
  return useQuery({
    queryKey: formKeys.list(params),
    queryFn: () => formService.getForms(params),
  });
}

export function useForm(id: number) {
  return useQuery({
    queryKey: formKeys.detail(id),
    queryFn: () => formService.getForm(id),
    enabled: id > 0,
  });
}

export function useCreateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateFormInput) => formService.createForm(input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: formKeys.all }),
  });
}

export function useUpdateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateFormInput }) =>
      formService.updateForm(id, input),
    onSettled: () => queryClient.invalidateQueries({ queryKey: formKeys.all }),
  });
}

export function useDeactivateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => formService.deactivateForm(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: formKeys.all }),
  });
}

export function useActivateForm() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => formService.activateForm(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: formKeys.all }),
  });
}

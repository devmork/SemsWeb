import { useMutation, useQueryClient } from "@tanstack/react-query";
import { studentService } from "../services/studentService";
import { studentsQueryKey } from "./useStudents";

export function useBulkRegisterStudents() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentIds: number[]) =>
      studentService.bulkRegisterStudents(studentIds),
    onSettled: () => queryClient.invalidateQueries({ queryKey: studentsQueryKey }),
  });
}

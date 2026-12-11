import { useMutation, useQueryClient } from "@tanstack/react-query";
import { studentService } from "../services/studentService";
import { studentsQueryKey } from "./useStudents";

export function useResendStudentSetup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (studentId: number) => studentService.resendStudentSetup(studentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: studentsQueryKey }),
  });
}

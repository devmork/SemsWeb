import { useQuery } from "@tanstack/react-query";
import { studentService } from "../services/studentService";
import type { GetStudentsParams } from "../types";

export const studentsQueryKey = ["students"] as const;

export function useStudents(params?: GetStudentsParams) {
  return useQuery({
    queryKey: [...studentsQueryKey, params?.search, params?.page, params?.pageSize],
    queryFn: () => studentService.getStudents(params),
  });
}

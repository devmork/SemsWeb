import { useQuery } from "@tanstack/react-query";
import { studentService } from "../services/studentService";
import type { GetStudentsParams } from "../types";

export const studentsQueryKey = ["students"] as const;

export function useStudents(params?: GetStudentsParams) {
  return useQuery({
    queryKey: [
      ...studentsQueryKey,
      params?.search,
      params?.accountStatus,
      params?.yearLevel,
      params?.program,
      params?.page,
      params?.pageSize,
    ],
    queryFn: () => studentService.getStudents(params),
  });
}

export function useStudentFilterOptions() {
  return useQuery({
    queryKey: [...studentsQueryKey, "filter-options"],
    queryFn: () => studentService.getFilterOptions(),
    staleTime: 5 * 60 * 1000,
  });
}

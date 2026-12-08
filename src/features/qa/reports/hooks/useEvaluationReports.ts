import { useQuery } from "@tanstack/react-query";
import { evaluationReportService } from "../services/evaluationReportService";
import type { EvaluationReportQuery } from "../types";

export const evaluationReportKeys = {
  all: ["qa", "evaluation-reports"] as const,
  teachers: (query: EvaluationReportQuery) =>
    [...evaluationReportKeys.all, "teachers", query] as const,
  facilities: (query: EvaluationReportQuery) =>
    [...evaluationReportKeys.all, "facilities", query] as const,
  teacherDetail: (teacherId: string, query: EvaluationReportQuery) =>
    [...evaluationReportKeys.all, "teacher-detail", teacherId, query] as const,
  facilityDetail: (facilityId: string, query: EvaluationReportQuery) =>
    [...evaluationReportKeys.all, "facility-detail", facilityId, query] as const,
};

export function useTeacherReports(query: EvaluationReportQuery, enabled: boolean) {
  return useQuery({
    queryKey: evaluationReportKeys.teachers(query),
    queryFn: () => evaluationReportService.getTeacherReports(query),
    enabled,
  });
}

export function useFacilityReports(query: EvaluationReportQuery, enabled: boolean) {
  return useQuery({
    queryKey: evaluationReportKeys.facilities(query),
    queryFn: () => evaluationReportService.getFacilityReports(query),
    enabled,
  });
}

export function useTeacherReportDetail(
  teacherId: string,
  query: EvaluationReportQuery,
  enabled: boolean,
) {
  return useQuery({
    queryKey: evaluationReportKeys.teacherDetail(teacherId, query),
    queryFn: () => evaluationReportService.getTeacherReportDetail(teacherId, query),
    enabled: enabled && teacherId !== "",
  });
}

export function useFacilityReportDetail(
  facilityId: string,
  query: EvaluationReportQuery,
  enabled: boolean,
) {
  return useQuery({
    queryKey: evaluationReportKeys.facilityDetail(facilityId, query),
    queryFn: () => evaluationReportService.getFacilityReportDetail(facilityId, query),
    enabled: enabled && facilityId !== "",
  });
}

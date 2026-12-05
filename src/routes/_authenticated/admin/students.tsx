import { StudentManagement } from "@/features/admin/students";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/admin/students")({
  component: StudentManagement,
});

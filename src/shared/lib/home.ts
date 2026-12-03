import type { UserRole } from "@/shared/types/user";

export type HomePath =
  | "/admin/users"
  | "/qa/evaluation-types"
  | "/student/evaluations"
  | "/forbidden";

export function homePathFor(role: UserRole | null): HomePath {
  switch (role) {
    case "admin":
      return "/admin/users";
    case "qa":
      return "/qa/evaluation-types";
    case "student":
      return "/student/evaluations";
    default:
      return "/forbidden";
  }
}

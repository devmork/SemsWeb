import type { UserRole } from "@/shared/types/user";
import type { PageMeta } from "@/shared/types/pagination";

/** Mirrors `SemsApi.DTO.Users.UserDto` (camelCase on the wire). */
export interface ManagedUser {
  id: number;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  pictureUrl: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
  roles: UserRole[];
}

export interface PagedUsers {
  data: ManagedUser[];
  meta: PageMeta;
}

export interface UpdateUserRolesInput {
  userId: number;
  roles: UserRole[];
}

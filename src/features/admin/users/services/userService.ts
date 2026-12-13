import { api } from "@/shared/api/client";
import type { UserRole } from "@/shared/types/user";
import type { PageMeta, PagedResult } from "@/shared/types/pagination";
import type { ManagedUser, PagedUsers } from "../types";

/** Mirrors `SemsApi.DTO.Users.UserDto`. */
type UserDto = {
  id: number;
  email: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  pictureUrl: string | null;
  status: string;
  lastLoginAt: string | null;
  createdAt: string;
  roles: string[];
};

function toUserRole(role: string): UserRole {
  const normalized = role.toLowerCase();
  if (normalized === "admin" || normalized === "qa") return normalized;
  return "student";
}

function toManagedUser(dto: UserDto): ManagedUser {
  return {
    id: dto.id,
    email: dto.email,
    firstName: dto.firstName ?? "",
    middleName: dto.middleName,
    lastName: dto.lastName ?? "",
    pictureUrl: dto.pictureUrl,
    status: dto.status ?? "",
    lastLoginAt: dto.lastLoginAt,
    createdAt: dto.createdAt ?? "",
    roles: Array.isArray(dto.roles) ? dto.roles.map(toUserRole) : [],
  };
}

function toDtoArray<T>(payload: unknown): T[] {
  if (Array.isArray(payload)) return payload as T[];
  if (
    payload &&
    typeof payload === "object" &&
    "data" in payload &&
    Array.isArray((payload as { data: unknown }).data)
  ) {
    return (payload as { data: T[] }).data;
  }
  return [];
}

export interface GetUsersParams {
  search?: string | undefined;
  role?: string | undefined;
  status?: string | undefined;
  page?: number;
  pageSize?: number;
}

export const userService = {
  /** `GET /api/users` - paginated (admin only). */
  async getUsers(params?: GetUsersParams): Promise<PagedUsers> {
    const { data } = await api.get<unknown>("/api/users", {
      params: {
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.role ? { role: params.role } : {}),
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.page !== undefined ? { page: params.page } : {}),
        ...(params?.pageSize !== undefined ? { pageSize: params.pageSize } : {}),
      },
    });

    // Backend returns PagedResult<UserDto> { data, meta }.
    if (data && typeof data === "object" && "meta" in data && "data" in data) {
      const payload = data as PagedResult<UserDto>;
      return {
        data: toDtoArray<UserDto>(payload.data).map(toManagedUser),
        meta: payload.meta as PageMeta,
      };
    }

    // Defensive fallback: plain array.
    const rows = toDtoArray<UserDto>(data);
    return {
      data: rows.map(toManagedUser),
      meta: { total: rows.length, page: 1, pageSize: rows.length || 20, totalPages: 1 },
    };
  },

  async getUser(id: number): Promise<ManagedUser> {
    const { data } = await api.get<UserDto>(`/api/users/${id}`);
    return toManagedUser(data);
  },

  /** `PUT /api/users/{id}/roles` - replaces the full role set. */
  async updateUserRoles(id: number, roles: UserRole[]): Promise<ManagedUser> {
    const { data } = await api.put<UserDto>(`/api/users/${id}/roles`, {
      roles,
    });
    return toManagedUser(data);
  },
};

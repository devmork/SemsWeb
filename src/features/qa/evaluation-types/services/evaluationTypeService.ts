import { api } from "@/shared/api/client";
import type {
  EvaluationType,
  CreateEvaluationTypeInput,
  UpdateEvaluationTypeInput,
} from "../types";

/** Mirrors `SemsApi.DTO.EvaluationType.GetEvaluationTypeRequest`. */
type EvaluationTypeDto = {
  evaluationTypeId: number;
  evaluationTypeName: string;
};

type PagedResult<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

function toEvaluationType(dto: EvaluationTypeDto): EvaluationType {
  return {
    evaluationTypeId: dto.evaluationTypeId,
    evaluationTypeName: dto.evaluationTypeName,
  };
}

export interface GetEvaluationTypesParams {
  search?: string | undefined;
}

export const evaluationTypeAdminService = {
  /**
   * `GET /api/evaluation-types` — optional `search`. Returns `PagedResult`.
   * The management UI has no pager, so fetch the full page cap (backend max is 100).
   */
  async getEvaluationTypes(
    params?: GetEvaluationTypesParams,
  ): Promise<EvaluationType[]> {
    const { data } = await api.get<PagedResult<EvaluationTypeDto>>(
      "/api/evaluation-types",
      {
        params: {
          page: 1,
          pageSize: 100,
          ...(params?.search ? { search: params.search } : {}),
        },
      },
    );
    return (data.data ?? []).map(toEvaluationType);
  },

  /** `GET /api/evaluation-types/{id}` */
  async getEvaluationType(id: number): Promise<EvaluationType> {
    const { data } = await api.get<EvaluationTypeDto>(
      `/api/evaluation-types/${id}`,
    );
    return toEvaluationType(data);
  },

  /** `POST /api/evaluation-types` — body is `{ evaluationTypeName }` only (id is server-assigned). */
  async createEvaluationType(
    input: CreateEvaluationTypeInput,
  ): Promise<EvaluationType> {
    const { data } = await api.post<EvaluationTypeDto>(
      "/api/evaluation-types",
      { evaluationTypeName: input.evaluationTypeName },
    );
    return toEvaluationType(data);
  },

  /** `PUT /api/evaluation-types/{id}` — body is `{ evaluationTypeName }` only (id is in the route). */
  async updateEvaluationType(
    input: UpdateEvaluationTypeInput,
  ): Promise<EvaluationType> {
    const { data } = await api.put<EvaluationTypeDto>(
      `/api/evaluation-types/${input.evaluationTypeId}`,
      { evaluationTypeName: input.evaluationTypeName },
    );
    return toEvaluationType(data);
  },

  /** `DELETE /api/evaluation-types/{id}` */
  async deleteEvaluationType(id: number): Promise<void> {
    await api.delete(`/api/evaluation-types/${id}`);
  },
};

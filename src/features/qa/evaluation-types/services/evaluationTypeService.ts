import { api } from "@/shared/api/client";
import type { PageMeta, PagedResult } from "@/shared/types/pagination";
import type {
  EvaluationType,
  CreateEvaluationTypeInput,
  UpdateEvaluationTypeInput,
} from "../types";

/** Mirrors `SemsApi.DTO.EvaluationType.GetEvaluationTypeRequest`. */
type EvaluationTypeDto = {
  evaluationTypeId: number;
  evaluationTypeName: string;
  isActive?: boolean;
};

function toEvaluationType(dto: EvaluationTypeDto): EvaluationType {
  return {
    evaluationTypeId: dto.evaluationTypeId,
    evaluationTypeName: dto.evaluationTypeName,
    isActive: dto.isActive ?? true,
  };
}

export interface GetEvaluationTypesParams {
  search?: string | undefined;
  page?: number;
  pageSize?: number;
}

export interface PagedEvaluationTypes {
  data: EvaluationType[];
  meta: PageMeta;
}

export const evaluationTypeAdminService = {
  /** `GET /api/evaluation-types` - paginated. */
  async getEvaluationTypes(
    params?: GetEvaluationTypesParams,
  ): Promise<PagedEvaluationTypes> {
    const { data } = await api.get<PagedResult<EvaluationTypeDto>>(
      "/api/evaluation-types",
      {
        params: {
          ...(params?.page !== undefined ? { page: params.page } : {}),
          ...(params?.pageSize !== undefined ? { pageSize: params.pageSize } : {}),
          ...(params?.search ? { search: params.search } : {}),
        },
      },
    );
    return { data: (data.data ?? []).map(toEvaluationType), meta: data.meta };
  },

  /** `GET /api/evaluation-types/{id}` */
  async getEvaluationType(id: number): Promise<EvaluationType> {
    const { data } = await api.get<EvaluationTypeDto>(
      `/api/evaluation-types/${id}`,
    );
    return toEvaluationType(data);
  },

  /** `POST /api/evaluation-types` - body is `{ evaluationTypeName }` only (id is server-assigned). */
  async createEvaluationType(
    input: CreateEvaluationTypeInput,
  ): Promise<EvaluationType> {
    const { data } = await api.post<EvaluationTypeDto>(
      "/api/evaluation-types",
      { evaluationTypeName: input.evaluationTypeName },
    );
    return toEvaluationType(data);
  },

  /** `PUT /api/evaluation-types/{id}` - body is `{ evaluationTypeName }` only (id is in the route). */
  async updateEvaluationType(
    input: UpdateEvaluationTypeInput,
  ): Promise<EvaluationType> {
    const { data } = await api.put<EvaluationTypeDto>(
      `/api/evaluation-types/${input.evaluationTypeId}`,
      { evaluationTypeName: input.evaluationTypeName },
    );
    return toEvaluationType(data);
  },

  /** `POST /api/evaluation-types/{id}/deactivate` — sets IsActive to false. */
  async deactivateEvaluationType(id: number): Promise<EvaluationType> {
    const { data } = await api.post<EvaluationTypeDto>(
      `/api/evaluation-types/${id}/deactivate`,
    );
    return toEvaluationType(data);
  },

  /** `POST /api/evaluation-types/{id}/activate` — sets IsActive back to true. */
  async activateEvaluationType(id: number): Promise<EvaluationType> {
    const { data } = await api.post<EvaluationTypeDto>(
      `/api/evaluation-types/${id}/activate`,
    );
    return toEvaluationType(data);
  },
};

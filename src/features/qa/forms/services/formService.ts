import { api } from "@/shared/api/client";
import type { PageMeta, PagedResult } from "@/shared/types/pagination";
import type {
  CreateFormInput,
  Form,
  UpdateFormInput,
} from "../types";

type FormDto = {
  formId: number;
  evaluationTypeId: number;
  title: string | null;
  description: string | null;
  status: number;
};

function toForm(dto: FormDto): Form {
  return {
    formId: dto.formId,
    evaluationTypeId: dto.evaluationTypeId,
    title: dto.title ?? "",
    description: dto.description,
    status: dto.status,
    isActive: dto.status === 1 ? 1 : 0,
  };
}

export interface GetFormsParams {
  search?: string | undefined;
  page?: number;
  pageSize?: number;
}

export interface PagedForms {
  data: Form[];
  meta: PageMeta;
}

export const formService = {
  /** `GET /api/forms` - paginated. */
  async getForms(params?: GetFormsParams): Promise<PagedForms> {
    const { data } = await api.get<PagedResult<FormDto>>("/api/forms", {
      params: {
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.page !== undefined ? { page: params.page } : {}),
        ...(params?.pageSize !== undefined ? { pageSize: params.pageSize } : {}),
      },
    });
    return {
      data: (data.data ?? []).map(toForm),
      meta: data.meta,
    };
  },

  /** `GET /api/forms/{id}` */
  async getForm(id: number): Promise<Form> {
    const { data } = await api.get<FormDto>(`/api/forms/${id}`);
    return toForm(data);
  },

  /** `POST /api/forms` */
  async createForm(input: CreateFormInput): Promise<Form> {
    const { data } = await api.post<FormDto>("/api/forms", input);
    return toForm(data);
  },

  /** `PUT /api/forms/{id}` */
  async updateForm(id: number, input: UpdateFormInput): Promise<Form> {
    const { data } = await api.put<FormDto>(`/api/forms/${id}`, input);
    return toForm(data);
  },

  /** `POST /api/forms/{id}/deactivate` — sets Status to Inactive (2). */
  async deactivateForm(id: number): Promise<Form> {
    const { data } = await api.post<FormDto>(`/api/forms/${id}/deactivate`);
    return toForm(data);
  },

  /** `POST /api/forms/{id}/activate` — sets Status back to Active (1). */
  async activateForm(id: number): Promise<Form> {
    const { data } = await api.post<FormDto>(`/api/forms/${id}/activate`);
    return toForm(data);
  },
};

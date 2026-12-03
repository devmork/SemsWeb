import { api } from "@/shared/api/client";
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

type PagedResult<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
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

export const formService = {
  /** `GET /api/forms` — optional `search`. Returns `PagedResult`. */
  async getForms(search?: string): Promise<Form[]> {
    const { data } = await api.get<PagedResult<FormDto>>("/api/forms", {
      params: search ? { search } : undefined,
    });
    return (data.data ?? []).map(toForm);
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

  /** `DELETE /api/forms/{id}` */
  async deleteForm(id: number): Promise<void> {
    await api.delete(`/api/forms/${id}`);
  },
};

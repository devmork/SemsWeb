import { api } from "@/shared/api/client";
import type {
  FormCategory,
  CreateFormCategoryInput,
  UpdateFormCategoryInput,
} from "../types";

type FormCategoryDto = {
  formCategoryId: number;
  formId: number;
  formCategoryName: string | null;
  formCategoryRate: number | null;
  displayOrder: number;
};

type PagedResult<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

function toFormCategory(dto: FormCategoryDto): FormCategory {
  return {
    formCategoryId: dto.formCategoryId,
    formId: dto.formId,
    formCategoryName: dto.formCategoryName ?? "",
    formCategoryRate: Number(dto.formCategoryRate ?? 0),
    displayOrder: dto.displayOrder,
  };
}

export const formCategoryService = {
  /** `GET /api/forms/{formId}/categories`. Returns `PagedResult`. */
  async getFormCategories(formId: number): Promise<FormCategory[]> {
    const { data } = await api.get<PagedResult<FormCategoryDto>>(
      `/api/forms/${formId}/categories`,
    );
    return (data.data ?? []).map(toFormCategory);
  },

  /** `POST /api/forms/{formId}/categories` — `formId` is in the route, not the body. */
  async addFormCategory(input: CreateFormCategoryInput): Promise<FormCategory> {
    const { data } = await api.post<FormCategoryDto>(
      `/api/forms/${input.formId}/categories`,
      {
        formCategoryName: input.formCategoryName,
        formCategoryRate: input.formCategoryRate,
      },
    );
    return toFormCategory(data);
  },

  /** `PUT /api/forms/{formId}/categories/{formCategoryId}` — ids are in the route. */
  async updateFormCategory(
    input: UpdateFormCategoryInput,
  ): Promise<FormCategory> {
    const { formId, formCategoryId, ...patch } = input;
    const { data } = await api.put<FormCategoryDto>(
      `/api/forms/${formId}/categories/${formCategoryId}`,
      patch,
    );
    return toFormCategory(data);
  },

  /** `DELETE /api/forms/{formId}/categories/{formCategoryId}` — ids are in the route. */
  async removeFormCategory(formId: number, formCategoryId: number): Promise<void> {
    await api.delete(`/api/forms/${formId}/categories/${formCategoryId}`);
  },
};

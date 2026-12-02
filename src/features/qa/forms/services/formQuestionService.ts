import { api } from "@/shared/api/client";
import type {
  FormQuestion,
  CreateFormQuestionInput,
  UpdateFormQuestionInput,
} from "../types";

type FormQuestionDto = {
  formQuestionId: number;
  formCategoryId: number;
  formQuestionName: string | null;
  position: number;
};

type PagedResult<T> = {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
};

function toFormQuestion(dto: FormQuestionDto): FormQuestion {
  return {
    formQuestionId: dto.formQuestionId,
    formCategoryId: dto.formCategoryId,
    formQuestionName: dto.formQuestionName ?? "",
    position: dto.position,
  };
}

export const formQuestionService = {
  /** `GET /api/forms/{formId}/categories/{categoryId}/questions`. Returns `PagedResult`. */
  async getQuestions(
    formId: number,
    categoryId: number,
  ): Promise<FormQuestion[]> {
    const { data } = await api.get<PagedResult<FormQuestionDto>>(
      `/api/forms/${formId}/categories/${categoryId}/questions`,
    );
    return (data.data ?? []).map(toFormQuestion);
  },

  /** `POST /api/forms/{formId}/categories/{categoryId}/questions` — ids are in the route. */
  async createQuestion(
    formId: number,
    categoryId: number,
    input: CreateFormQuestionInput,
  ): Promise<FormQuestion> {
    const { data } = await api.post<FormQuestionDto>(
      `/api/forms/${formId}/categories/${categoryId}/questions`,
      { formQuestionName: input.formQuestionName, position: input.position },
    );
    return toFormQuestion(data);
  },

  /** `PUT /api/forms/{formId}/categories/{categoryId}/questions/{questionId}` — ids are in the route. */
  async updateQuestion(
    formId: number,
    categoryId: number,
    questionId: number,
    input: UpdateFormQuestionInput,
  ): Promise<FormQuestion> {
    const { data } = await api.put<FormQuestionDto>(
      `/api/forms/${formId}/categories/${categoryId}/questions/${questionId}`,
      { formQuestionName: input.formQuestionName, position: input.position },
    );
    return toFormQuestion(data);
  },

  /** `DELETE /api/forms/{formId}/categories/{categoryId}/questions/{questionId}` — ids are in the route. */
  async deleteQuestion(
    formId: number,
    categoryId: number,
    questionId: number,
  ): Promise<void> {
    await api.delete(
      `/api/forms/${formId}/categories/${categoryId}/questions/${questionId}`,
    );
  },
};

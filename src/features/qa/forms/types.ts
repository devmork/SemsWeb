/** Mirrors `SemsApi.DTO.EvaluationForm.GetFormRequest` (camelCase on the wire). */
export interface Form {
  formId: number;
  evaluationTypeId: number;
  title: string;
  description: string | null;
  /** `status` from the API; the UI treats any non-zero value as active. */
  status: number;
  /** Derived by the caller from the evaluation-type list; not returned by the form API. */
  evaluationTypeName?: string;
  /** Derived from `status` for callers that expect the old flag. */
  isActive?: 0 | 1;
}

export interface CreateFormInput {
  evaluationTypeId: number;
  title: string;
  description?: string | undefined;
}

export interface UpdateFormInput {
  evaluationTypeId: number;
  title: string;
  description?: string | undefined;
}

export interface EvaluationType {
  evaluationTypeId: number;
  evaluationTypeName: string;
}

/** Mirrors `SemsApi.DTO.FormCategory.GetFormCategoryRequest`. */
export interface FormCategory {
  formCategoryId: number;
  formId: number;
  formCategoryName: string;
  formCategoryRate: number;
  displayOrder: number;
}

/** Mirrors `SemsApi.DTO.FormQuestion.FormQuestionResponse`. */
export interface FormQuestion {
  formQuestionId: number;
  formCategoryId: number;
  formQuestionName: string;
  position: number;
}

export interface CreateFormCategoryInput {
  formId: number;
  formCategoryName: string;
  formCategoryRate: number;
}

export interface UpdateFormCategoryInput {
  formCategoryId: number;
  formId: number;
  formCategoryName: string;
  formCategoryRate: number;
}

export interface CreateFormQuestionInput {
  formQuestionName: string;
  position: number;
}

export interface UpdateFormQuestionInput {
  formQuestionName: string;
  position: number;
}

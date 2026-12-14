import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  IconArrowLeft,
  IconCheck,
  IconPencil,
  IconPlus,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/shared/lib/utils";
import {
  useCreateForm,
  useForms,
  useUpdateForm,
  useForm,
} from "../hooks/useForms";
import {
  useCreateFormCategory,
  useDeleteFormCategory,
  useFormCategories,
  useUpdateFormCategory,
} from "../hooks/useFormCategories";
import {
  useCreateFormQuestion,
  useDeleteFormQuestion,
  useFormQuestionsForCategories,
  useUpdateFormQuestion,
} from "../hooks/useFormQuestions";
import { useEvaluationTypes } from "@/features/qa/evaluation-types";
import { formService } from "../services/formService";
import { findFormWithTitle } from "../types";
import type { FormCategory, FormQuestion } from "../types";

const INPUT_CLASS =
  "h-8 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

interface DraftQuestion {
  key: number;
  text: string;
}

interface DraftCategory {
  key: number;
  name: string;
  rate: number;
  questions: DraftQuestion[];
}

interface DraftForm {
  title: string;
  description: string;
  evaluationTypeId: number;
  categories: DraftCategory[];
}

const EMPTY_DRAFT: DraftForm = {
  title: "",
  description: "",
  evaluationTypeId: 0,
  categories: [],
};

let localId = -1;
const nextLocalId = () => localId--;

function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } })
      .response;
    if (response?.data?.message) return response.data.message;
  }
  return "Could not save the form. Please try again.";
}

/** Draft-then-save form builder with compact form details and sections
 * layout: categories on the left, questions for the selected category on
 * the right. Categories are highlighted when selected. */
export function FormBuilder({ formId }: { formId?: number | undefined }) {
  const navigate = useNavigate();
  const editingId = formId && formId > 0 ? formId : 0;

  const formQuery = useForm(editingId);
  const categoriesQuery = useFormCategories(editingId);
  const serverCategories = useMemo(
    () => categoriesQuery.data ?? [],
    [categoriesQuery.data],
  );
  const questionResults = useFormQuestionsForCategories(
    editingId,
    serverCategories,
  );
  const evaluationTypesQuery = useEvaluationTypes({ page: 1, pageSize: 100 });
  const evaluationTypes = evaluationTypesQuery.data?.data ?? [];

  const [draft, setDraft] = useState<DraftForm>(EMPTY_DRAFT);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [newCategory, setNewCategory] = useState("");
  const [newRate, setNewRate] = useState("");
  const [newQuestion, setNewQuestion] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(
    null,
  );
  const [editCategoryName, setEditCategoryName] = useState("");
  const [editCategoryRate, setEditCategoryRate] = useState("");
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(
    null,
  );
  const [editQuestionText, setEditQuestionText] = useState("");

  // Live duplicate-title check: the API search is a substring match, so
  // every form that could duplicate the typed title is in this result
  // set; findFormWithTitle then only accepts an exact (CI) match. The
  // form being edited is excluded so it can keep its own title.
  const [debouncedTitle, setDebouncedTitle] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedTitle(draft.title.trim()), 300);
    return () => clearTimeout(timer);
  }, [draft.title]);
  const titleCheckQuery = useForms({
    search: debouncedTitle || undefined,
    page: 1,
    pageSize: 100,
  });
  const isDuplicateTitle =
    debouncedTitle !== "" &&
    findFormWithTitle(
      titleCheckQuery.data?.data ?? [],
      debouncedTitle,
      editingId,
    ) !== undefined;

  const hydratedFor = useRef<number | null>(null);
  const questionsReady = questionResults.every((result) => !result.isPending);
  const isLoading =
    editingId > 0 &&
    (formQuery.isPending || categoriesQuery.isPending || !questionsReady);

  useEffect(() => {
    if (!editingId || formQuery.isPending || categoriesQuery.isPending) return;
    if (!formQuery.data || !questionsReady) return;
    if (hydratedFor.current === editingId) return;
    hydratedFor.current = editingId;
    setDraft({
      title: formQuery.data.title,
      description: formQuery.data.description ?? "",
      evaluationTypeId: formQuery.data.evaluationTypeId,
      categories: serverCategories.map((category, index) => ({
        key: category.formCategoryId,
        name: category.formCategoryName,
        rate: category.formCategoryRate,
        questions: (questionResults[index]?.data ?? []).map((question) => ({
          key: question.formQuestionId,
          text: question.formQuestionName,
        })),
      })),
    });
  }, [
    editingId,
    formQuery.data,
    formQuery.isPending,
    categoriesQuery.isPending,
    questionsReady,
    serverCategories,
    questionResults,
  ]);

  const activeId = selectedId ?? draft.categories[0]?.key ?? null;
  const activeCategory = draft.categories.find(
    (category) => category.key === activeId,
  );
  const totalRate = draft.categories.reduce(
    (sum, category) => sum + category.rate,
    0,
  );
  const isFullyAllocated = totalRate >= 100;

  const patchDraft = (patch: Partial<DraftForm>) =>
    setDraft((current) => ({ ...current, ...patch }));

  const updateCategory = (
    categoryKey: number,
    patch: Partial<Pick<DraftCategory, "name" | "rate">>,
  ) =>
    setDraft((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.key === categoryKey ? { ...category, ...patch } : category,
      ),
    }));

  const addCategory = () => {
    const name = newCategory.trim();
    const rate = Number(newRate);
    if (!name) return setError("Enter a category name.");
    if (!Number.isFinite(rate) || rate <= 0 || rate > 100)
      return setError("Category weight must be between 1 and 100.");
    if (isFullyAllocated)
      return setError(
        "100% is already allocated — remove or reduce a category first.",
      );
    if (totalRate + rate > 100)
      return setError(
        `Weights would exceed 100% — only ${100 - totalRate}% remains.`,
      );
    if (
      draft.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())
    )
      return setError("That category already exists in this form.");
    const key = nextLocalId();
    setDraft((current) => ({
      ...current,
      categories: [...current.categories, { key, name, rate, questions: [] }],
    }));
    setSelectedId(key);
    setNewCategory("");
    setNewRate("");
    setError(null);
  };

  const saveCategoryEdit = () => {
    if (editingCategoryId === null) return;
    const name = editCategoryName.trim();
    const rate = Number(editCategoryRate);
    if (!name || !Number.isFinite(rate) || rate <= 0 || rate > 100) return;
    const current = draft.categories.find(
      (category) => category.key === editingCategoryId,
    );
    if (!current) return;
    const remaining = 100 - (totalRate - current.rate);
    if (rate > remaining)
      return setError(
        `Weights would exceed 100% — only ${Math.max(remaining, 0)}% remains for this category.`,
      );
    updateCategory(editingCategoryId, { name, rate });
    setError(null);
    setEditingCategoryId(null);
  };

  const removeCategory = (categoryKey: number) => {
    setDraft((current) => ({
      ...current,
      categories: current.categories.filter((c) => c.key !== categoryKey),
    }));
    if (activeId === categoryKey) setSelectedId(null);
    setEditingCategoryId(null);
  };

  const addQuestion = () => {
    if (!activeCategory) return;
    const text = newQuestion.trim();
    if (!text) return setError("Enter the question text.");
    setDraft((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.key === activeCategory.key
          ? {
              ...category,
              questions: [...category.questions, { key: nextLocalId(), text }],
            }
          : category,
      ),
    }));
    setNewQuestion("");
    setError(null);
  };

  const saveQuestionEdit = () => {
    if (!activeCategory || editingQuestionId === null) return;
    const text = editQuestionText.trim();
    if (!text) return;
    setDraft((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.key === activeCategory.key
          ? {
              ...category,
              questions: category.questions.map((question) =>
                question.key === editingQuestionId
                  ? { ...question, text }
                  : question,
              ),
            }
          : category,
      ),
    }));
    setEditingQuestionId(null);
  };

  const removeQuestion = (questionKey: number) => {
    if (!activeCategory) return;
    setDraft((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.key === activeCategory.key
          ? {
              ...category,
              questions: category.questions.filter(
                (q) => q.key !== questionKey,
              ),
            }
          : category,
      ),
    }));
    setEditingQuestionId(null);
  };

  const createForm = useCreateForm();
  const updateForm = useUpdateForm();
  const createCategory = useCreateFormCategory();
  const updateCategoryApi = useUpdateFormCategory();
  const deleteCategoryApi = useDeleteFormCategory();
  const createQuestion = useCreateFormQuestion();
  const updateQuestionApi = useUpdateFormQuestion();
  const deleteQuestionApi = useDeleteFormQuestion();

  const handleSave = async () => {
    if (!draft.title.trim()) return setError("A form title is required.");
    if (!draft.evaluationTypeId) return setError("Choose an evaluation type.");
    if (draft.categories.length === 0)
      return setError("Add at least one category to this form.");
    const empty = draft.categories.find((c) => c.questions.length === 0);
    if (empty)
      return setError(`Add at least one question under “${empty.name}”.`);
    if (isDuplicateTitle)
      return setError("A form with this title already exists.");
    // Authoritative re-check at save time: the live check above only
    // holds the first page and can be stale, so scan every search page
    // for an exact title match before writing anything.
    try {
      const trimmedTitle = draft.title.trim();
      let page = 1;
      let duplicateFound = false;
      for (;;) {
        const existing = await formService.getForms({
          search: trimmedTitle,
          page,
          pageSize: 100,
        });
        if (findFormWithTitle(existing.data, trimmedTitle, editingId)) {
          duplicateFound = true;
          break;
        }
        if (page >= existing.meta.totalPages) break;
        page += 1;
      }
      if (duplicateFound)
        return setError("A form with this title already exists.");
    } catch {
      return setError("Could not verify the form title. Please try again.");
    }
    setError(null);
    setSaving(true);

    try {
      let formIdToUse = editingId;
      const formInput = {
        evaluationTypeId: draft.evaluationTypeId,
        title: draft.title.trim(),
        description: draft.description.trim() || undefined,
      };
      if (formIdToUse) {
        await updateForm.mutateAsync({ id: formIdToUse, input: formInput });
      } else {
        const created = await createForm.mutateAsync(formInput);
        formIdToUse = created.formId;
      }

      const serverQuestionsByCategory = new Map<number, FormQuestion[]>();
      serverCategories.forEach((category, index) => {
        serverQuestionsByCategory.set(
          category.formCategoryId,
          questionResults[index]?.data ?? [],
        );
      });

      const categoryOps = draft.categories.map(async (category) => {
        let categoryId = category.key;
        if (categoryId < 0) {
          const created = await createCategory.mutateAsync({
            formId: formIdToUse,
            formCategoryName: category.name,
            formCategoryRate: category.rate,
          });
          categoryId = created.formCategoryId;
        } else {
          await updateCategoryApi.mutateAsync({
            formCategoryId: categoryId,
            formId: formIdToUse,
            formCategoryName: category.name,
            formCategoryRate: category.rate,
          });
        }

        const previous = serverQuestionsByCategory.get(categoryId) ?? [];
        const questionOps: Promise<unknown>[] = category.questions.map(
          (question, index) =>
            question.key > 0
              ? updateQuestionApi.mutateAsync({
                  formId: formIdToUse,
                  categoryId,
                  questionId: question.key,
                  input: {
                    formQuestionName: question.text,
                    position: index + 1,
                  },
                })
              : createQuestion.mutateAsync({
                  formId: formIdToUse,
                  categoryId,
                  input: {
                    formQuestionName: question.text,
                    position: index + 1,
                  },
                }),
        );
        const kept = new Set(category.questions.map((q) => q.key));
        for (const question of previous) {
          if (!kept.has(question.formQuestionId)) {
            questionOps.push(
              deleteQuestionApi.mutateAsync({
                formId: formIdToUse,
                categoryId,
                questionId: question.formQuestionId,
              }),
            );
          }
        }
        await Promise.all(questionOps);
      });

      const deletedCategories = serverCategories
        .filter(
          (category: FormCategory) =>
            !draft.categories.some((c) => c.key === category.formCategoryId),
        )
        .map((category: FormCategory) =>
          deleteCategoryApi.mutateAsync({
            formId: formIdToUse,
            formCategoryId: category.formCategoryId,
          }),
        );

      await Promise.all([...categoryOps, ...deletedCategories]);
      navigate({ to: "/qa/forms" });
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex w-full flex-col gap-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-5">
      <header className="flex flex-wrap items-start gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back to forms"
          onClick={() => navigate({ to: "/qa/forms" })}>
          <IconArrowLeft aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {editingId ? "Edit Form" : "New Form"}
          </h1>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Button
            type="button"
            onClick={() => void handleSave()}
            disabled={saving || isDuplicateTitle}
            className="font-semibold">
            {saving ? "Saving…" : "Save Form"}
          </Button>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {/* Compact form details */}
      <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
        <div className="flex items-center gap-2.5 mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Form details
          </h2>
          {formQuery.data ? (
            formQuery.data.status === 1 ? (
              <Badge className="border-none bg-success/10 text-success hover:bg-success/20">
                Active
              </Badge>
            ) : (
              <Badge className="border-none bg-muted text-muted-foreground">
                <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
                Inactive
              </Badge>
            )
          ) : null}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="builder-title"
              className="text-xs font-medium text-muted-foreground">
              FORM TITLE
            </label>
            <Input
              id="builder-title"
              value={draft.title}
              placeholder="e.g. Grade 9 Teacher Evaluation"
              className={INPUT_CLASS}
              onChange={(e) => patchDraft({ title: e.target.value })}
            />
            {isDuplicateTitle ? (
              <p role="alert" className="text-xs text-destructive">
                A form with this title already exists.
              </p>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-1">
            <label
              htmlFor="builder-type"
              className="text-xs font-medium text-muted-foreground">
              EVALUATION TYPE
            </label>
            <select
              id="builder-type"
              value={draft.evaluationTypeId || ""}
              className={INPUT_CLASS}
              onChange={(e) =>
                patchDraft({ evaluationTypeId: Number(e.target.value) })
              }>
              <option value="">Select a type…</option>
              {evaluationTypes.map((type) => (
                <option
                  key={type.evaluationTypeId}
                  value={type.evaluationTypeId}>
                  {type.evaluationTypeName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
            <label
              htmlFor="builder-description"
              className="text-xs font-medium text-muted-foreground">
              DESCRIPTION
            </label>
            <textarea
              id="builder-description"
              rows={2}
              value={draft.description}
              placeholder="Optional guidance shown to respondents"
              className="w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              onChange={(e) => patchDraft({ description: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Categories (left) + Questions (right) sections */}
      <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(320px,400px)_1fr] xl:items-start">
        {/* Categories section */}
        <section className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm">
          <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Categories
              </h2>
            </div>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
                isFullyAllocated
                  ? "bg-success/10 text-success"
                  : "bg-muted text-muted-foreground",
              )}>
              {totalRate}% allocated
            </span>
          </div>

          {draft.categories.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-xs text-muted-foreground">
              No categories yet — add the first one below.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {draft.categories.map((category) => (
                <li
                  key={category.key}
                  className={cn(
                    "rounded-lg border p-3",
                    activeId === category.key
                      ? "border-primary bg-primary/5"
                      : "border-border",
                  )}>
                  {editingCategoryId === category.key ? (
                    <div className="flex flex-col gap-2">
                      <Input
                        aria-label="Category name"
                        value={editCategoryName}
                        autoFocus
                        className="text-sm font-semibold text-foreground"
                        onChange={(e) => setEditCategoryName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") saveCategoryEdit();
                          if (e.key === "Escape") setEditingCategoryId(null);
                        }}
                      />
                      <div className="flex gap-2">
                        <Input
                          aria-label="Category weight"
                          type="number"
                          min={1}
                          max={100}
                          value={editCategoryRate}
                          className="w-20 text-sm font-semibold text-foreground"
                          onChange={(e) => setEditCategoryRate(e.target.value)}
                        />
                        <Button
                          size="icon-sm"
                          aria-label="Save category"
                          onClick={saveCategoryEdit}>
                          <IconCheck aria-hidden="true" />
                        </Button>
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label="Cancel editing"
                          onClick={() => setEditingCategoryId(null)}>
                          <IconX aria-hidden="true" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        className="min-w-0 flex-1 text-left"
                        onClick={() => setSelectedId(category.key)}>
                        <span className="block text-sm font-medium break-words text-foreground">
                          {category.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {category.questions.length} question
                          {category.questions.length === 1 ? "" : "s"}
                        </span>
                      </button>
                      <span className="rounded-full border border-border bg-muted px-2 py-0.5 [font-size:10px] font-medium text-muted-foreground">
                        {category.rate}%
                      </span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Edit ${category.name}`}
                        onClick={() => {
                          setEditingCategoryId(category.key);
                          setEditCategoryName(category.name);
                          setEditCategoryRate(String(category.rate));
                        }}>
                        <IconPencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Delete ${category.name}`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => removeCategory(category.key)}>
                        <IconTrash aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-col gap-2 border-t border-border pt-4">
            <Input
              aria-label="New category name"
              value={newCategory}
              placeholder="Category name"
              disabled={isFullyAllocated}
              className="min-w-0 flex-1"
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }}
            />
            <Input
              aria-label="New category weight"
              type="number"
              min={1}
              max={100}
              value={newRate}
              placeholder="Weight (%)"
              disabled={isFullyAllocated}
              className="min-w-0 flex-1"
              onChange={(e) => setNewRate(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCategory();
                }
              }}
            />
            <Button
              type="button"
              className="w-full shrink-0"
              disabled={
                !newCategory.trim() || !newRate.trim() || isFullyAllocated
              }
              onClick={addCategory}>
              <IconPlus aria-hidden="true" /> Add
            </Button>
            {isFullyAllocated && (
              <p className="text-center text-xs text-muted-foreground">
                100% allocated — remove or reduce a category to add another.
              </p>
            )}
          </div>
        </section>

        {/* Questions section */}
        <section className="min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Questions
          </h2>
          {!activeCategory ? (
            <p className="mt-3 rounded-lg border border-dashed border-border bg-muted/30 px-3 py-8 text-center text-sm text-muted-foreground">
              Select a category first, then add its questions here.
            </p>
          ) : (
            <>
              <div className="mb-2 w-full rounded-lg border border-primary/20 bg-primary/5 px-4 py-2 text-center">
                <span className="text-sm font-semibold text-foreground">
                  {activeCategory.name}
                </span>
                <span className="text-sm text-muted-foreground">
                  {" "}
                  ({activeCategory.rate}%)
                </span>
              </div>
              <div className="mt-2 rounded-lg border border-border p-3">
                {activeCategory.questions.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No questions yet in this category.
                  </p>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-muted/50">
                      <tr>
                        <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">#</th>
                        <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Question</th>
                        <th className="px-3 py-2 text-right text-xs font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activeCategory.questions.map((question, index) => (
                        <tr key={question.key} className="border-t border-border">
                          <td className="px-3 py-2 text-sm text-muted-foreground">{index + 1}</td>
                          <td className="px-3 py-2 text-sm text-foreground">
                            {editingQuestionId === question.key ? (
                              <div className="flex w-full gap-2">
                                <Input
                                  aria-label="Edit question"
                                  value={editQuestionText}
                                  autoFocus
                                  className="text-sm min-w-0 flex-1"
                                  onChange={(e) => setEditQuestionText(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") saveQuestionEdit();
                                    if (e.key === "Escape") setEditingQuestionId(null);
                                  }}
                                />
                                <Button size="icon-sm" aria-label="Save question" onClick={saveQuestionEdit}>
                                  <IconCheck aria-hidden="true" />
                                </Button>
                                <Button variant="outline" size="icon-sm" aria-label="Cancel editing" onClick={() => setEditingQuestionId(null)}>
                                  <IconX aria-hidden="true" />
                                </Button>
                              </div>
                            ) : (
                              question.text
                            )}
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Edit ${question.text}`}
                                onClick={() => {
                                  setEditingQuestionId(question.key);
                                  setEditQuestionText(question.text);
                                }}>
                                <IconPencil aria-hidden="true" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Delete ${question.text}`}
                                className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => removeQuestion(question.key)}>
                                <IconTrash aria-hidden="true" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="mt-2 flex flex-col gap-1.5 sm:flex-row sm:items-end">
                <Input
                  aria-label="New question"
                  value={newQuestion}
                  placeholder="Add a question…"
                  className="min-w-0 flex-1"
                  onChange={(e) => setNewQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addQuestion();
                    }
                  }}
                />
                <Button
                  type="button"
                  className="w-full shrink-0 sm:w-auto"
                  disabled={!newQuestion.trim()}
                  onClick={addQuestion}>
                  <IconPlus aria-hidden="true" /> Add
                </Button>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { useEvaluationTypes } from "@/features/qa/evaluation-types";
import { useDeleteForm, useForms } from "../hooks/useForms";
import type { Form } from "../types";
import { FormTable } from "./FormTable";

/** Forms list page: server-backed table with search, create entry, and inline delete confirmation. */
export function FormManagement() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const formsQuery = useForms({
    search: debouncedQuery || undefined,
    page,
    pageSize,
  });
  // Fetch enough evaluation types to resolve names for the visible forms.
  const typesQuery = useEvaluationTypes({ page: 1, pageSize: 100 });
  const deleteForm = useDeleteForm();
  const [pendingDelete, setPendingDelete] = useState<Form | null>(null);

  const typeNames = useMemo(
    () =>
      new Map(
        (typesQuery.data?.data ?? []).map((type) => [
          type.evaluationTypeId,
          type.evaluationTypeName,
        ]),
      ),
    [typesQuery.data],
  );

  const rows = useMemo(() => {
    const forms = formsQuery.data?.data ?? [];
    return forms.map((form) => ({
      ...form,
      evaluationTypeName: typeNames.get(form.evaluationTypeId) ?? "—",
    }));
  }, [formsQuery.data, typeNames]);
  const meta = formsQuery.data?.meta;

  const openForm = (form: Form) =>
    navigate({ to: "/qa/forms/$formId", params: { formId: String(form.formId) } });

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Forms
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose an evaluation type, then create this form&apos;s own categories
            and the questions under each one.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search forms..."
              aria-label="Search forms"
              className="pl-3"
            />
          </div>
          <Button onClick={() => navigate({ to: "/qa/forms/create" })}>
            Add Form
          </Button>
        </div>
      </header>

      {formsQuery.isPending ? (
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      ) : formsQuery.isError ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Couldn&apos;t load forms. Check your connection and try again.
        </p>
      ) : rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-border bg-card py-16 text-center shadow-sm">
          <p className="text-sm font-medium">
            {debouncedQuery ? "No matching forms" : "No form templates yet"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {debouncedQuery
              ? "Try a different search term."
              : "Create one to add categories and questions inside it."}
          </p>
        </div>
      ) : (
        <FormTable
          forms={rows}
          onManageContent={openForm}
          onEdit={openForm}
          onDelete={setPendingDelete}
          pagination={
            meta ? (
              <TablePagination
                meta={meta}
                onPageChange={setPage}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                }}
              />
            ) : undefined
          }
        />
      )}

      {pendingDelete && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 px-5 py-4">
          <p className="text-sm text-foreground">
            Delete <strong className="font-medium">{pendingDelete.title}</strong>?
            Its categories and questions go with it.
          </p>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPendingDelete(null)}>
              Cancel
            </Button>
            <Button
              disabled={deleteForm.isPending}
              onClick={() => {
                deleteForm.mutate(pendingDelete.formId, {
                  onSuccess: () => setPendingDelete(null),
                });
              }}>
              {deleteForm.isPending ? "Deleting..." : "Delete form"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

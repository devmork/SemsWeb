import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { IconPlus, IconSearch } from "@tabler/icons-react";
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { useEvaluationTypes } from "@/features/qa/evaluation-types";
import { useSessions } from "@/features/qa/sessions";
import { useActivateForm, useDeactivateForm, useForms } from "../hooks/useForms";
import type { Form } from "../types";
import { ActivateFormDialog } from "./ActivateFormDialog";
import { DeactivateFormDialog } from "./DeactivateFormDialog";
import { FormTable } from "./FormTable";

/** Sentinel for "no constraint" — Radix Select rejects an empty-string value. */
const ALL = "all";

/** `GET /api/forms` has no type/status params, so a filter fetches one wide
 * page and narrows it client-side (paginated locally while active). */
const FILTER_FETCH_SIZE = 500;

/** Status filter values are sentinels; labels render inside the trigger,
 * so the raw value (e.g. "active") never reaches the UI. */
const STATUS_OPTIONS = [
  { value: ALL, label: "All Status" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

/** Forms list page: server-backed table with search, filters, create entry, and deactivate confirmation dialog. */
export function FormManagement() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [typeFilter, setTypeFilter] = useState(ALL);
  const [statusFilter, setStatusFilter] = useState(ALL);

  const clientFiltering = typeFilter !== ALL || statusFilter !== ALL;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const formsQuery = useForms({
    search: debouncedQuery || undefined,
    page: clientFiltering ? 1 : page,
    pageSize: clientFiltering ? FILTER_FETCH_SIZE : pageSize,
  });
  // One fetch serves both the Evaluation Type filter options and the names
  // shown in the table for the visible forms.
  const typesQuery = useEvaluationTypes({ page: 1, pageSize: 100 });
  const deactivateForm = useDeactivateForm();
  const activateForm = useActivateForm();
  const [pendingDeactivate, setPendingDeactivate] = useState<Form | null>(null);
  const [pendingActivate, setPendingActivate] = useState<Form | null>(null);

  // A form with an active (ongoing) session cannot be deactivated. The
  // check only runs while the deactivate dialog is open for a form.
  const activeSessionCheck = useSessions({
    ...(pendingDeactivate ? { formId: pendingDeactivate.formId } : {}),
    page: 1,
    pageSize: 100,
    enabled: pendingDeactivate !== null,
  });
  const hasActiveSession = (activeSessionCheck.data?.data ?? []).some(
    (session) => session.phase === "Ongoing",
  );
  const isCheckingActiveSession =
    pendingDeactivate !== null && activeSessionCheck.isPending;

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

  const matchedForms = useMemo(() => {
    const forms = formsQuery.data?.data ?? [];
    return forms
      .map((form) => ({
        ...form,
        evaluationTypeName: typeNames.get(form.evaluationTypeId) ?? "—",
      }))
      .filter((form) => {
        if (typeFilter !== ALL && String(form.evaluationTypeId) !== typeFilter) {
          return false;
        }
        if (statusFilter !== ALL) {
          const matches =
            statusFilter === "active" ? form.status === 1 : form.status !== 1;
          if (!matches) return false;
        }
        return true;
      });
  }, [formsQuery.data, typeNames, typeFilter, statusFilter]);

  // Filters run client-side, so the visible slice paginates locally.
  const rows = useMemo(
    () =>
      clientFiltering
        ? matchedForms.slice((page - 1) * pageSize, page * pageSize)
        : matchedForms,
    [matchedForms, clientFiltering, page, pageSize],
  );

  const meta = useMemo(() => {
    if (!clientFiltering) return formsQuery.data?.meta;
    const total = matchedForms.length;
    return {
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }, [formsQuery.data, clientFiltering, matchedForms, page, pageSize]);

  const openForm = (form: Form) =>
    navigate({ to: "/qa/forms/$formId", params: { formId: String(form.formId) } });

  const typeOptions = useMemo(
    () =>
      (typesQuery.data?.data ?? []).map((type) => ({
        value: String(type.evaluationTypeId),
        label: type.evaluationTypeName,
      })),
    [typesQuery.data],
  );

  // The trigger shows just the option's name, never its numeric id
  // (SelectValue would otherwise print the raw value).
  const selectedTypeLabel =
    typeOptions.find((option) => option.value === typeFilter)?.label ??
    "All Evaluation Types";
  const selectedStatusLabel =
    STATUS_OPTIONS.find((option) => option.value === statusFilter)?.label ??
    "All Status";

  const onTypeChange = (value: string | null) => {
    setTypeFilter(value || ALL);
    setPage(1);
  };
  const onStatusChange = (value: string | null) => {
    setStatusFilter(value || ALL);
    setPage(1);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3 sm:max-w-md">
          <div className="relative w-full sm:w-80">
            <IconSearch
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              name="form-search"
              autoComplete="off"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search forms…"
              aria-label="Search forms"
              className="pl-9"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={typeFilter} onValueChange={onTypeChange}>
            <SelectTrigger aria-label="Filter by evaluation type" className="w-[220px]">
              <SelectValue placeholder="Evaluation Type">
                {() => (
                  <span className="truncate font-medium text-foreground">
                    {selectedTypeLabel}
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All Evaluation Types</SelectItem>
              {typeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={onStatusChange}>
            <SelectTrigger aria-label="Filter by status" className="w-[170px]">
              <SelectValue placeholder="Status">
                {() => (
                  <span className="truncate font-medium text-foreground">
                    {selectedStatusLabel}
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={() => navigate({ to: "/qa/forms/create" })}>
            <IconPlus /> Add Form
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
            {debouncedQuery || clientFiltering ? "No matching forms" : "No form templates yet"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {debouncedQuery || clientFiltering
              ? "Try a different search term or clear the filters."
              : "Create one to add categories and questions inside it."}
          </p>
        </div>
      ) : (
        <FormTable
          forms={rows}
          onEdit={openForm}
          onDeactivate={setPendingDeactivate}
          onActivate={setPendingActivate}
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

      <DeactivateFormDialog
        open={pendingDeactivate !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeactivate(null);
        }}
        form={pendingDeactivate}
        onConfirm={(id) => {
          if (hasActiveSession || isCheckingActiveSession) return;
          deactivateForm.mutate(id, {
            onSuccess: () => setPendingDeactivate(null),
          });
        }}
        isPending={deactivateForm.isPending}
        hasActiveSession={hasActiveSession}
        isCheckingActiveSession={isCheckingActiveSession}
      />
      <ActivateFormDialog
        open={pendingActivate !== null}
        onOpenChange={(open) => {
          if (!open) setPendingActivate(null);
        }}
        form={pendingActivate}
        onConfirm={(id) => {
          activateForm.mutate(id, {
            onSuccess: () => setPendingActivate(null),
          });
        }}
        isPending={activateForm.isPending}
      />
    </div>
  );
}

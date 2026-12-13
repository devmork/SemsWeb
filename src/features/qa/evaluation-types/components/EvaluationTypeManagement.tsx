import { useState, useEffect, type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable } from "@/shared/components/ResponsiveTable";
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { IconBan, IconCircleCheck, IconEdit, IconPlus, IconSearch, IconTags } from "@tabler/icons-react";
import {
  useActivateEvaluationType,
  useCreateEvaluationType,
  useDeactivateEvaluationType,
  useEvaluationTypes,
  useUpdateEvaluationType,
} from "../hooks/useEvaluationTypes";
import { EvaluationTypeDialog } from "./EvaluationTypeDialog";
import { ActivateEvaluationTypeDialog } from "./ActivateEvaluationTypeDialog";
import { DeactivateEvaluationTypeDialog } from "./DeactivateEvaluationTypeDialog";
import type { EvaluationType, CreateEvaluationTypeInput } from "../types";

function mutationErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } })
      .response;
    if (response?.data?.message) return response.data.message;
  }
  return "Something went wrong. Please try again.";
}

function TableSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-muted/50 px-5 py-3">
        <Skeleton className="h-3 w-24" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-0">
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-20" />
        </div>
      ))}
    </div>
  );
}

function StateCard({
  icon,
  title,
  description,
  tone = "muted",
}: {
  icon: ReactNode;
  title: string;
  description: string;
  tone?: "muted" | "error";
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card px-6 py-16 text-center shadow-sm">
      <div
        className={`flex size-12 items-center justify-center rounded-full ${
          tone === "error"
            ? "bg-destructive/10 text-destructive"
            : "bg-muted text-muted-foreground"
        }`}>
        {icon}
      </div>
      <div className="space-y-1">
        <p className="text-base font-semibold text-foreground">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function EvaluationTypeManagement() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const {
    data,
    isPending,
    isError,
    error,
  } = useEvaluationTypes({
    search: debouncedQuery || undefined,
    page,
    pageSize,
  });
  const types = data?.data ?? [];
  const meta = data?.meta;

  // First-page (100) list for the dialog's duplicate-name flag; the
  // paginated/search-filtered list above would miss names on other pages.
  // Evaluation types are few, and the backend error backstops any name
  // beyond this page. Submit stays blocked while this query loads.
  const { data: allTypesData, isPending: isExistingTypesLoading } =
    useEvaluationTypes({
      page: 1,
      pageSize: 100,
    });
  const existingTypes = allTypesData?.data ?? [];

  const {
    mutate: createType,
    isPending: isCreating,
    error: createError,
    reset: resetCreateError,
  } = useCreateEvaluationType();
  const {
    mutate: updateType,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdateError,
  } = useUpdateEvaluationType();
  const {
    mutate: deactivateType,
    isPending: isDeactivating,
    error: deactivateError,
    reset: resetDeactivateError,
  } = useDeactivateEvaluationType();
  const activateType = useActivateEvaluationType();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EvaluationType | null>(null);
  const [deactivateDialogOpen, setDeactivateDialogOpen] = useState(false);
  const [deactivating, setDeactivating] = useState<EvaluationType | null>(null);
  const [activateDialogOpen, setActivateDialogOpen] = useState(false);
  const [activating, setActivating] = useState<EvaluationType | null>(null);

  const submitError =
    mutationErrorMessage(createError) ?? mutationErrorMessage(updateError);
  const deactivateSubmitError = mutationErrorMessage(deactivateError);
  const activateSubmitError = mutationErrorMessage(activateType.error);

  const openCreate = () => {
    setEditing(null);
    resetCreateError();
    resetUpdateError();
    setDialogOpen(true);
  };

  const handleSubmit = (input: CreateEvaluationTypeInput) => {
    const onSuccess = () => {
      setDialogOpen(false);
      setEditing(null);
    };
    if (editing) {
      updateType(
        { evaluationTypeId: editing.evaluationTypeId, ...input },
        { onSuccess },
      );
    } else {
      createType(input, { onSuccess });
    }
  };

  const handleDeactivateConfirm = (id: number) => {
    deactivateType(id, {
      onSuccess: () => {
        setDeactivateDialogOpen(false);
        setDeactivating(null);
      },
    });
  };

  const handleActivateConfirm = (id: number) => {
    activateType.mutate(id, {
      onSuccess: () => {
        setActivateDialogOpen(false);
        setActivating(null);
      },
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <IconSearch
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            name="evaluation-type-search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search types…"
            aria-label="Search evaluation types"
            className="pl-9"
          />
        </div>
        <Button onClick={openCreate}>
          <IconPlus /> Add Type
        </Button>
      </header>

      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <StateCard
          icon={<IconTags className="size-5" />}
          title="Couldn't load evaluation types"
          description={
            error instanceof Error
              ? error.message
              : "Check your connection and try again."
          }
          tone="error"
        />
      ) : types.length > 0 ? (
        <ResponsiveTable
          ariaLabel="Evaluation types"
          minWidth="420px"
          items={types}
          rowKey={(type) => type.evaluationTypeId}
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
          columns={[
            {
              header: "Name",
              primary: true,
              cell: (type) => (
                <span className="font-medium text-foreground">
                  {type.evaluationTypeName}
                </span>
              ),
            },
            {
              header: "Status",
              cell: (type) =>
                type.isActive ? (
                  <Badge className="border-none bg-success/10 text-success hover:bg-success/20">
                    Active
                  </Badge>
                ) : (
                  <Badge className="border-none bg-muted text-muted-foreground">
                    <span className="size-1.5 rounded-full bg-muted-foreground" aria-hidden="true" />
                    Inactive
                  </Badge>
                ),
            },
          ]}
          actions={(type) => (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Edit ${type.evaluationTypeName}`}
                onClick={() => {
                  setEditing(type);
                  resetCreateError();
                  resetUpdateError();
                  setDialogOpen(true);
                }}>
                <IconEdit />
              </Button>
              {type.isActive ? (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Deactivate ${type.evaluationTypeName}`}
                  className="text-warning hover:bg-warning/10 hover:text-warning"
                  onClick={() => {
                    resetDeactivateError();
                    setDeactivating(type);
                    setDeactivateDialogOpen(true);
                  }}>
                  <IconBan />
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Activate ${type.evaluationTypeName}`}
                  className="text-success hover:bg-success/10 hover:text-success"
                  onClick={() => {
                    setActivating(type);
                    setActivateDialogOpen(true);
                  }}>
                  <IconCircleCheck />
                </Button>
              )}
            </>
          )}
        />
      ) : (
        <StateCard
          icon={<IconTags className="size-5" />}
          title={debouncedQuery ? "No types found" : "No evaluation types yet"}
          description={
            debouncedQuery
              ? "Try a different name."
              : "Add an evaluation type to start organizing categories and questions."
          }
        />
      )}

      <EvaluationTypeDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditing(null);
        }}
        evaluationType={editing}
        existingTypes={existingTypes}
        isExistingTypesLoading={isExistingTypesLoading}
        onSubmit={handleSubmit}
        isPending={isCreating || isUpdating}
        submitError={submitError}
      />
      <DeactivateEvaluationTypeDialog
        open={deactivateDialogOpen}
        onOpenChange={(open) => {
          setDeactivateDialogOpen(open);
          if (!open) setDeactivating(null);
        }}
        evaluationType={deactivating}
        onConfirm={handleDeactivateConfirm}
        isPending={isDeactivating}
        error={deactivateSubmitError}
      />
      <ActivateEvaluationTypeDialog
        open={activateDialogOpen}
        onOpenChange={(open) => {
          setActivateDialogOpen(open);
          if (!open) setActivating(null);
        }}
        evaluationType={activating}
        onConfirm={handleActivateConfirm}
        isPending={activateType.isPending}
        error={activateSubmitError}
      />
    </div>
  );
}

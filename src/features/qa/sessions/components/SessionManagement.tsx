import { useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { IconCalendarEvent } from "@tabler/icons-react";
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import {
  useCreateSession,
  useDeleteSession,
  useSessions,
  useUpdateSession,
} from "../hooks/useSessions";
import type { CreateSessionInput, Session } from "../types";
import { SessionTable } from "./SessionTable";
import { SessionDialog } from "./SessionDialog";
import { DeleteSessionDialog } from "./DeleteSessionDialog";

function mutationErrorMessage(error: unknown): string | null {
  if (!error) return null;
  if (typeof error === "object" && "response" in error) {
    // The API's GlobalExceptionHandler returns ProblemDetails: the human
    // message lives in `title` (FluentValidation messages are joined there).
    const data = (
      error as { response?: { data?: { title?: string; message?: string } } }
    ).response?.data;
    if (data?.title) return data.title;
    if (data?.message) return data.message;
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
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  tone?: "muted" | "error";
  action?: ReactNode;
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
      {action}
    </div>
  );
}

export function SessionManagement() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [query, setQuery] = useState("");

  const { data, isPending, isError, error } = useSessions({ page, pageSize });
  const sessions = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const {
    mutate: createSession,
    isPending: isCreating,
    error: createError,
    reset: resetCreateError,
  } = useCreateSession();
  const {
    mutate: updateSession,
    isPending: isUpdating,
    error: updateError,
    reset: resetUpdateError,
  } = useUpdateSession();
  const {
    mutate: deleteSession,
    isPending: isDeleting,
    error: deleteError,
    reset: resetDeleteError,
  } = useDeleteSession();

  const [sessionDialogOpen, setSessionDialogOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingSession, setDeletingSession] = useState<Session | null>(null);

  const trimmedQuery = query.trim().toLowerCase();
  const filteredSessions = useMemo(
    () =>
      trimmedQuery
        ? sessions.filter(
            (s) =>
              (s.formTitle ?? "").toLowerCase().includes(trimmedQuery) ||
              (s.schoolYear ?? "").toLowerCase().includes(trimmedQuery),
          )
        : sessions,
    [sessions, trimmedQuery],
  );

  const submitError =
    mutationErrorMessage(createError) ?? mutationErrorMessage(updateError);
  const deleteSubmitError = mutationErrorMessage(deleteError);

  const handleSessionSubmit = (
    input: CreateSessionInput | Parameters<typeof updateSession>[0]["input"],
  ) => {
    const onSuccess = () => {
      setSessionDialogOpen(false);
      setEditingSession(null);
    };
    if (editingSession) {
      updateSession({ id: editingSession.id, input }, { onSuccess });
    } else {
      createSession(input as CreateSessionInput, { onSuccess });
    }
  };

  const handleDeleteConfirm = (id: number) => {
    deleteSession(id, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setDeletingSession(null);
      },
    });
  };

  const openCreate = () => {
    setEditingSession(null);
    resetCreateError();
    resetUpdateError();
    setSessionDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Evaluation Sessions
          </h1>
          <p className="text-sm text-muted-foreground">
            Bind a form to a school year, semester, and year level, then set
            the window it opens and closes.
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
              placeholder="Search sessions…"
              aria-label="Search sessions"
              className="pl-3"
            />
          </div>
          <Button onClick={openCreate}>Add Session</Button>
        </div>
      </header>

      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <StateCard
          tone="error"
          icon={<IconCalendarEvent className="size-5" />}
          title="Couldn't load sessions"
          description={
            error instanceof Error
              ? error.message
              : "Check your connection and try again."
          }
          action={
            <Button
              variant="outline"
              size="sm"
              onClick={() => window.location.reload()}>
              Retry
            </Button>
          }
        />
      ) : filteredSessions.length === 0 ? (
        <StateCard
          icon={<IconCalendarEvent className="size-5" />}
          title={trimmedQuery ? "No sessions found" : "No evaluation sessions yet"}
          description={
            trimmedQuery
              ? "Try a different form title or school year."
              : "Create a session to pair a form with a school year and year level."
          }
        />
      ) : (
        <SessionTable
          sessions={filteredSessions}
          onEdit={(session) => {
            setEditingSession(session);
            resetCreateError();
            resetUpdateError();
            setSessionDialogOpen(true);
          }}
          onDelete={(session) => {
            resetDeleteError();
            setDeletingSession(session);
            setDeleteDialogOpen(true);
          }}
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

      <SessionDialog
        open={sessionDialogOpen}
        onOpenChange={(open) => {
          setSessionDialogOpen(open);
          if (!open) setEditingSession(null);
        }}
        session={editingSession}
        onSubmit={handleSessionSubmit}
        isPending={isCreating || isUpdating}
        submitError={submitError}
      />
      <DeleteSessionDialog
        open={deleteDialogOpen}
        onOpenChange={(open) => {
          setDeleteDialogOpen(open);
          if (!open) setDeletingSession(null);
        }}
        session={deletingSession}
        onConfirm={handleDeleteConfirm}
        isPending={isDeleting}
        error={deleteSubmitError}
      />
    </div>
  );
}

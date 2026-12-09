import { useMemo, useState, type ReactNode } from "react";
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
import { IconCalendarEvent, IconPlus, IconSearch } from "@tabler/icons-react";
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { SEMESTERS } from "@/shared/lib/semester";
import { useEvaluationTypes } from "@/features/qa/evaluation-types";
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

/** Sentinel for "no constraint" — Radix Select rejects an empty-string value. */
const ALL = "all";

/** `GET /api/sessions` has no evaluationTypeId (or search) param and caps
 * `pageSize` at 100, so those filters fetch one wide page and narrow it
 * client-side (paginated locally while active). School Year and Semester
 * are real API query params and always filter server-side. */
const FILTER_FETCH_SIZE = 100;

export function SessionManagement() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState(ALL);
  const [schoolYearFilter, setSchoolYearFilter] = useState(ALL);
  const [semesterFilter, setSemesterFilter] = useState(ALL);

  const trimmedQuery = query.trim().toLowerCase();
  const clientFiltering = typeFilter !== ALL || trimmedQuery !== "";

  const { data, isPending, isError, error } = useSessions({
    ...(schoolYearFilter !== ALL ? { schoolYear: schoolYearFilter } : {}),
    ...(semesterFilter !== ALL ? { semester: Number(semesterFilter) } : {}),
    page: clientFiltering ? 1 : page,
    pageSize: clientFiltering ? FILTER_FETCH_SIZE : pageSize,
  });
  // Dropdown options come from the API too: every evaluation type, and the
  // distinct school years present on existing sessions.
  const typesQuery = useEvaluationTypes({ page: 1, pageSize: 100 });
  const yearsQuery = useSessions({ page: 1, pageSize: FILTER_FETCH_SIZE });
  const schoolYears = useMemo(() => {
    const years = new Set<string>();
    for (const session of yearsQuery.data?.data ?? []) {
      if (session.schoolYear) years.add(session.schoolYear);
    }
    return [...years].sort((a, b) => b.localeCompare(a));
  }, [yearsQuery.data]);

  // Triggers show just the selected option's label, never its raw value
  // (the numeric type id / semester number stays internal only).
  const typeOptions = useMemo(
    () =>
      (typesQuery.data?.data ?? []).map((type) => ({
        value: String(type.evaluationTypeId),
        label: type.evaluationTypeName,
      })),
    [typesQuery.data],
  );
  const selectedTypeLabel =
    typeOptions.find((option) => option.value === typeFilter)?.label ??
    "All evaluation types";
  const selectedSchoolYearLabel =
    schoolYearFilter === ALL ? "All school years" : schoolYearFilter;
  const selectedSemesterLabel =
    SEMESTERS.find((s) => String(s.value) === semesterFilter)?.label ??
    "All semesters";

  const sessions = useMemo(() => data?.data ?? [], [data]);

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

  // School Year / Semester already filtered server-side; Evaluation Type and
  // the search box have no API params, so they narrow the loaded rows here.
  const matchedSessions = useMemo(
    () =>
      sessions.filter((s) => {
        if (typeFilter !== ALL && String(s.evaluationTypeId) !== typeFilter) {
          return false;
        }
        if (trimmedQuery) {
          const haystacks = [
            s.formTitle,
            s.schoolYear,
            s.evaluationTypeName,
          ].map((value) => (value ?? "").toLowerCase());
          if (!haystacks.some((value) => value.includes(trimmedQuery))) {
            return false;
          }
        }
        return true;
      }),
    [sessions, typeFilter, trimmedQuery],
  );

  // Client-side filters paginate locally; otherwise the server meta drives it.
  const filteredSessions = useMemo(
    () =>
      clientFiltering
        ? matchedSessions.slice((page - 1) * pageSize, page * pageSize)
        : matchedSessions,
    [matchedSessions, clientFiltering, page, pageSize],
  );

  const meta = useMemo(() => {
    if (!clientFiltering) return data?.meta;
    const total = matchedSessions.length;
    return {
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    };
  }, [data, clientFiltering, matchedSessions, page, pageSize]);

  const onTypeChange = (value: string | null) => {
    setTypeFilter(value || ALL);
    setPage(1);
  };
  const onSchoolYearChange = (value: string | null) => {
    setSchoolYearFilter(value || ALL);
    setPage(1);
  };
  const onSemesterChange = (value: string | null) => {
    setSemesterFilter(value || ALL);
    setPage(1);
  };

  const hasActiveFilters =
    clientFiltering || schoolYearFilter !== ALL || semesterFilter !== ALL;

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
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3 sm:max-w-md">
          <div className="relative w-full sm:w-80">
            <IconSearch
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search sessions…"
              aria-label="Search sessions"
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
              <SelectItem value={ALL}>All evaluation types</SelectItem>
              {typeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={schoolYearFilter} onValueChange={onSchoolYearChange}>
            <SelectTrigger aria-label="Filter by school year" className="w-[160px]">
              <SelectValue placeholder="School Year">
                {() => (
                  <span className="truncate font-medium text-foreground">
                    {selectedSchoolYearLabel}
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All school years</SelectItem>
              {schoolYears.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={semesterFilter} onValueChange={onSemesterChange}>
            <SelectTrigger aria-label="Filter by semester" className="w-[180px]">
              <SelectValue placeholder="Semester">
                {() => (
                  <span className="truncate font-medium text-foreground">
                    {selectedSemesterLabel}
                  </span>
                )}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All semesters</SelectItem>
              {SEMESTERS.map((semester) => (
                <SelectItem key={semester.value} value={String(semester.value)}>
                  {semester.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openCreate}>
            <IconPlus /> Add Session
          </Button>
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
          title={hasActiveFilters ? "No sessions found" : "No evaluation sessions yet"}
          description={
            hasActiveFilters
              ? "Try a different search term or clear the filters."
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

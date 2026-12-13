import { useEffect, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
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
import { TablePagination } from "@/shared/components/TablePagination";
import { DEFAULT_PAGE_SIZE } from "@/shared/types/pagination";
import { StudentTable } from "./StudentTable";
import {
  BulkRegisterStudentsDialog,
} from "./BulkRegisterStudentsDialog";
import {
  BulkRegisterStudentsResultDialog,
  type BulkRegistrationOutcome,
} from "./BulkRegisterStudentsResultDialog";
import { useBulkRegisterStudents } from "../hooks/useBulkRegisterStudents";
import { useStudentFilterOptions, useStudents } from "../hooks/useStudents";

const ALL = "all";

const ACCOUNT_STATUS_OPTIONS = [
  { value: ALL, label: "All Account Statuses" },
  { value: "registered", label: "Registered" },
  { value: "not-registered", label: "Not registered" },
];

/** Grade-scale label mirroring the sessions scale (Nursery/Kinder/Grade N). */
function yearLevelLabel(value: number): string {
  if (value === 0) return "Nursery";
  if (value === -1) return "Kinder 1";
  if (value === -2) return "Kinder 2";
  return value >= 1 && value <= 12 ? `Grade ${value}` : `Level ${value}`;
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
          <Skeleton className="size-9 shrink-0 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-9 w-32" />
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

export function StudentManagement() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [accountStatus, setAccountStatus] = useState(ALL);
  const [yearLevel, setYearLevel] = useState(ALL);
  const [program, setProgram] = useState(ALL);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [outcomes, setOutcomes] = useState<BulkRegistrationOutcome[] | null>(
    null,
  );
  const bulkRegister = useBulkRegisterStudents();

  function clearSelection() {
    setSelectedIds(new Set());
  }

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isPending, isError, error } = useStudents({
    search: debouncedQuery || undefined,
    accountStatus: accountStatus !== ALL ? accountStatus : undefined,
    yearLevel: yearLevel !== ALL ? Number(yearLevel) : undefined,
    program: program !== ALL ? program : undefined,
    page,
    pageSize,
  });
  const filterOptions = useStudentFilterOptions();
  const hasActiveFilters =
    debouncedQuery !== "" ||
    accountStatus !== ALL ||
    yearLevel !== ALL ||
    program !== ALL;

  const selectedAccountStatusLabel =
    ACCOUNT_STATUS_OPTIONS.find((o) => o.value === accountStatus)?.label ??
    "All Account Statuses";
  const selectedYearLevelLabel =
    yearLevel === ALL
      ? "All Year Levels"
      : yearLevelLabel(Number(yearLevel));
  const selectedProgramLabel = program === ALL ? "All Programs" : program;

  const meta = data?.meta;
  const students = data?.students ?? [];

  function toggleSelect(row: (typeof students)[number]) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(row.studentId)) next.delete(row.studentId);
      else next.add(row.studentId);
      return next;
    });
  }

  function toggleSelectAll(checked: boolean) {
    const selectableIds = students
      .filter((row) => !row.hasAccount)
      .map((row) => row.studentId);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) selectableIds.forEach((id) => next.add(id));
      else selectableIds.forEach((id) => next.delete(id));
      return next;
    });
  }

  function handleBulkConfirm() {
    const byId = new Map(students.map((s) => [s.studentId, s]));
    bulkRegister.mutate([...selectedIds], {
      onSuccess: (response) => {
        setConfirmOpen(false);
        clearSelection();
        setOutcomes(
          response.results.map((r) => {
            const student = byId.get(r.studentId);
            return {
              studentId: r.studentId,
              label: student?.fullName || student?.idNumber || `#${r.studentId}`,
              success: r.success,
              emailAccepted: r.emailAccepted,
              message: r.message,
            };
          }),
        );
      },
    });
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground max-[320px]:hidden"
            aria-hidden
          />
          <Input
            type="search"
            name="student-search"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
              clearSelection();
            }}
            placeholder="Search by name or id number…"
            aria-label="Search students"
            className="pl-9 max-[320px]:pl-3"
          />
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Select
            value={accountStatus}
            onValueChange={(v) => {
              setAccountStatus(v ?? ALL);
              setPage(1);
              clearSelection();
            }}>
            <SelectTrigger aria-label="Filter by account status" className="w-full sm:w-[190px]">
              <SelectValue placeholder="All Account Statuses">
                {() => <span className="truncate">{selectedAccountStatusLabel}</span>}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {ACCOUNT_STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={yearLevel}
            onValueChange={(v) => {
              setYearLevel(v ?? ALL);
              setPage(1);
              clearSelection();
            }}>
            <SelectTrigger aria-label="Filter by year level" className="w-full sm:w-[170px]">
              <SelectValue placeholder="All Year Levels">
                {() => <span className="truncate">{selectedYearLevelLabel}</span>}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All Year Levels</SelectItem>
              {(filterOptions.data?.yearLevels ?? []).map((y) => (
                <SelectItem key={y} value={String(y)}>{yearLevelLabel(y)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={program}
            onValueChange={(v) => {
              setProgram(v ?? ALL);
              setPage(1);
              clearSelection();
            }}>
            <SelectTrigger aria-label="Filter by program" className="w-full sm:w-[190px]">
              <SelectValue placeholder="All Programs">
                {() => <span className="truncate">{selectedProgramLabel}</span>}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL}>All Programs</SelectItem>
              {(filterOptions.data?.programs ?? []).map((p) => (
                <SelectItem key={p} value={p}>{p}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </header>

      {selectedIds.size > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm">
          <p className="text-sm text-foreground">
            <span className="font-medium">{selectedIds.size}</span> student
            {selectedIds.size === 1 ? "" : "s"} selected
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={clearSelection}>
              Clear
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={bulkRegister.isPending}
              onClick={() => setConfirmOpen(true)}>
              Register selected
            </Button>
          </div>
        </div>
      ) : null}

      {isPending ? (
        <TableSkeleton />
      ) : isError ? (
        <StateCard
          icon={<Search className="size-5" />}
          title="Couldn't load students"
          description={
            error instanceof Error ? error.message : "Check your connection and try again."
          }
          tone="error"
        />
      ) : data?.students && data.students.length > 0 ? (
        <StudentTable
          students={data.students}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          pagination={
            meta ? (
              <TablePagination
                meta={meta}
                onPageChange={(p) => {
                  setPage(p);
                  clearSelection();
                }}
                onPageSizeChange={(size) => {
                  setPageSize(size);
                  setPage(1);
                  clearSelection();
                }}
              />
            ) : undefined
          }
        />
      ) : (
        <StateCard
          icon={<Search className="size-5" />}
          title={hasActiveFilters ? "No students found" : "No students yet"}
          description={
            hasActiveFilters
              ? "Try a different search term or clear the filters."
              : "Enrolled students will appear here."
          }
        />
      )}

      <BulkRegisterStudentsDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        count={selectedIds.size}
        onConfirm={handleBulkConfirm}
        isPending={bulkRegister.isPending}
      />
      <BulkRegisterStudentsResultDialog
        open={outcomes !== null}
        onOpenChange={(open) => {
          if (!open) setOutcomes(null);
        }}
        outcomes={outcomes ?? []}
      />
    </div>
  );
}

import { useEffect, useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StudentTable } from "./StudentTable";
import { useStudents } from "../hooks/useStudents";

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
  const [page, setPage] = useState(1);
  const pageSize = 20;

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 300);
    return () => clearTimeout(timer);
  }, [query]);

  const { data, isPending, isError, error } = useStudents({
    search: debouncedQuery || undefined,
    page,
    pageSize,
  });

  const meta = data?.meta;
  const hasPrev = page > 1;
  const hasNext = meta ? page < meta.totalPages : false;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Students
          </h1>
          <p className="text-sm text-muted-foreground">
            {meta?.total ?? 0} enrolled student{
              (meta?.total ?? 0) !== 1 ? "s" : ""
            }.
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground max-[320px]:hidden"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or id number…"
            aria-label="Search students"
            className="pl-9 max-[320px]:pl-3"
          />
        </div>
      </header>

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
        <>
          <StudentTable students={data.students} />
          <div className="flex items-center justify-between gap-2">
            <Button
              onClick={() => setPage((p) => p - 1)}
              disabled={!hasPrev}
              size="sm">
              Prev
            </Button>
            <span className="text-sm text-muted-foreground">
              Page {page} of {meta?.totalPages ?? 1}
            </span>
            <Button
              onClick={() => setPage((p) => p + 1)}
              disabled={!hasNext}
              size="sm">
              Next
            </Button>
          </div>
        </>
      ) : (
        <StateCard
          icon={<Search className="size-5" />}
          title={debouncedQuery ? "No students found" : "No students yet"}
          description={
            debouncedQuery
              ? "Try a different name or id number."
              : "Enrolled students will appear here."
          }
        />
      )}
    </div>
  );
}

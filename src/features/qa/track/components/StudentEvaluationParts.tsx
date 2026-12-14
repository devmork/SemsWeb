import type { ReactNode } from "react";
import { Star } from "lucide-react";
import { RatingBar } from "@/features/qa/reports";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SEMESTERS } from "@/shared/lib/semester";
import { cn } from "@/shared/lib/utils";
import type {
  StudentEvaluationCategory,
  StudentEvaluationData,
  StudentEvaluationTarget,
} from "../types";
import {
  categoryStats,
  matchesPeriod,
} from "../hooks/useStudentEvaluation";

/**
 * Clickable heading tab in the Questions card ("Questions" beside
 * "Strength and Recommendation" / "Comment"). Selected = dark with a
 * primary underline; a dot marks written feedback worth opening.
 */
export function QuestionTabHeading({
  label,
  selected,
  showDot,
  onClick,
}: {
  label: string;
  selected: boolean;
  showDot?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={cn(
        "inline-flex cursor-pointer items-center gap-2 text-sm font-bold tracking-tight transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        selected
          ? "text-foreground underline decoration-primary decoration-2 underline-offset-4"
          : "text-muted-foreground hover:text-foreground",
      )}>
      {label}
      {showDot ? (
        <span
          className="size-2 rounded-full bg-success"
          aria-label="Has written feedback"
        />
      ) : null}
    </button>
  );
}

export function SectionTitle({
  children,
  right,
}: {
  children: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
        {children}
      </h2>
      {right}
    </div>
  );
}

export function StatusPill({ status }: { status: "done" | "pending" }) {
  const done = status === "done";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        done ? "bg-success/10 text-success" : "bg-muted text-muted-foreground",
      )}>
      <span
        className={cn(
          "size-1.5 rounded-full",
          done ? "bg-success" : "bg-muted-foreground",
        )}
        aria-hidden
      />
      {done ? "Done" : "Pending"}
    </span>
  );
}

/**
 * Card body beside the sidebar: only the School Year + Semester filters,
 * with this student's teachers (or facilities) for the filtered period
 * listed below them. Picking one drives the Questions card.
 */
export function TeachersCard({
  data,
  target,
  onTargetChange,
  schoolYear,
  onSchoolYearChange,
  semester,
  onSemesterChange,
}: {
  data: StudentEvaluationData;
  target: StudentEvaluationTarget | null;
  onTargetChange: (targetId: number) => void;
  schoolYear: string;
  onSchoolYearChange: (schoolYear: string) => void;
  semester: number;
  onSemesterChange: (semester: number) => void;
}) {
  const periodMatches = matchesPeriod(data, schoolYear, semester);
  const semesterLabel =
    SEMESTERS.find((s) => s.value === semester)?.label ?? "Select semester";
  // Targets grouped by the form each was evaluated under, in first-seen
  // order — every form tied to this eval type (for the row's period) is
  // visible here; the table above only shows the eval type itself.
  const formGroups = new Map<string, StudentEvaluationTarget[]>();
  for (const candidate of data.targets) {
    const group = formGroups.get(candidate.formTitle) ?? [];
    group.push(candidate);
    formGroups.set(candidate.formTitle, group);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="teacher-school-year"
            className="text-xs font-medium text-muted-foreground uppercase">
            School Year
          </label>
          <Select
            value={schoolYear || null}
            onValueChange={(value) => onSchoolYearChange(value ?? "")}>
            <SelectTrigger
              id="teacher-school-year"
              className="w-full"
              aria-label="Filter by school year">
              <SelectValue placeholder="Select school year">
                {(value) =>
                  value === null || value === ""
                    ? "Select year"
                    : String(value)
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {data.schoolYears.map((year) => (
                <SelectItem key={year} value={year}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="teacher-semester"
            className="text-xs font-medium text-muted-foreground uppercase">
            Semester
          </label>
          <Select
            value={String(semester)}
            onValueChange={(value) =>
              onSemesterChange(value ? Number(value) : 1)
            }>
            <SelectTrigger
              id="teacher-semester"
              className="w-full"
              aria-label="Filter by semester">
              <SelectValue>{() => semesterLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SEMESTERS.map((option) => (
                <SelectItem key={option.value} value={String(option.value)}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-3">
        {!periodMatches ? (
          <p className="rounded-lg border border-dashed border-border bg-muted/30 px-3 py-4 text-center text-xs text-muted-foreground">
            No evaluations recorded for this school year and semester.
          </p>
        ) : (
          <div className="flex flex-col gap-4">
            {[...formGroups.entries()].map(([formTitle, targets]) => (
              <div key={formTitle} className="flex flex-col gap-2">
                <h3 className="px-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                  {formTitle}
                </h3>
                {targets.map((teacher) => {
                  const selected = teacher.targetId === target?.targetId;
                  return (
                    <button
                      key={teacher.targetId}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onTargetChange(teacher.targetId)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        selected
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/60",
                      )}>
                      <span className="min-w-0">
                        <span
                          className={cn(
                            "block truncate text-sm text-foreground",
                            selected ? "font-semibold" : "font-medium",
                          )}>
                          {teacher.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {[
                            teacher.subtitle,
                            teacher.submittedAt
                              ? `Submitted ${teacher.submittedAt}`
                              : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                      </span>
                      <StatusPill status={teacher.status} />
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Horizontal category picker above the Questions card: one row of
 * categories (up to 4 across), each with its weight, answered count, and
 * overall rating from this student's answers. Picking one populates the
 * Questions card below.
 */
export function CategoryPicker({
  categories,
  target,
  category,
  onCategoryChange,
  hideSelection = false,
}: {
  /** The selected target's own form categories (per facility for facilities). */
  categories: StudentEvaluationCategory[];
  target: StudentEvaluationTarget | null;
  category: StudentEvaluationCategory;
  onCategoryChange: (categoryId: number) => void;
  /** When true, no category renders as selected (e.g. feedback tab open). */
  hideSelection?: boolean;
}) {
  const columnsClass = [
    "sm:grid-cols-1",
    "sm:grid-cols-2",
    "sm:grid-cols-3",
    "sm:grid-cols-4",
  ][Math.min(categories.length, 4) - 1] ?? "sm:grid-cols-3";
  return (
    <div className={cn("grid gap-2", columnsClass)}>
      {categories.map((candidate) => {
        const selected =
          !hideSelection && candidate.categoryId === category.categoryId;
        const stats = target
          ? categoryStats(target, candidate)
          : {
              answered: 0,
              total: candidate.questions.length,
              average: null,
            };
        return (
          <button
            key={candidate.categoryId}
            type="button"
            aria-pressed={selected}
            onClick={() => onCategoryChange(candidate.categoryId)}
            className={cn(
              "flex w-full cursor-pointer flex-col gap-1.5 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              selected
                ? "border-primary bg-primary/5"
                : "border-border hover:bg-muted/60",
            )}>
            <div className="flex items-start justify-between gap-3">
              <span
                className={cn(
                  "min-w-0 text-sm break-words text-foreground",
                  selected ? "font-semibold" : "font-medium",
                )}>
                {candidate.name}
              </span>
              <span className="shrink-0 text-right">
                <span className="block text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
                  Overall Rating
                </span>
                <span className="block text-sm font-semibold tabular-nums text-foreground">
                  {stats.average === null ? (
                    "—"
                  ) : (
                    <>
                      {stats.average.toFixed(2)}{" "}
                      <span className="font-normal text-muted-foreground">
                        / 5
                      </span>
                    </>
                  )}
                </span>
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              {candidate.weight}% weight · {stats.answered}/{stats.total}{" "}
              answered
            </span>
            <RatingBar rating={stats.average} className="w-full" />
          </button>
        );
      })}
    </div>
  );
}

/** Read-only student rating as filled stars (same look as the taking screen). */
export function ReadOnlyStars({ value }: { value: number | null }) {
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={
        value === null ? "Not answered" : `Rated ${value} out of 5`
      }>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            "size-4",
            value !== null && star <= value
              ? "fill-brand-accent text-brand-accent"
              : "text-muted-foreground/30",
          )}
          aria-hidden="true"
        />
      ))}
      <span className="ml-1.5 text-sm font-medium tabular-nums text-foreground">
        {value === null ? "—" : `${value}/5`}
      </span>
    </span>
  );
}

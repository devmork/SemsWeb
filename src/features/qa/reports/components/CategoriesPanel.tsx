/**
 * Tabbed Categories layout for the QA report detail page: categories as a
 * left tab list (name, weight, rating bar); clicking a category drives the
 * right panel. Right panel tabs: Questions (that category's questions,
 * paginated) | Summary (the summary panel, passed in
 * as `summarySlot`).
 */
import { useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { EvaluationResultsDetail } from "../types";

type Category = EvaluationResultsDetail["categories"][number];

const PAGE_SIZE = 5;

interface CategoriesPanelProps {
  categories: Category[];
  summarySlot: ReactNode;
}

export function CategoriesPanel({ categories, summarySlot }: CategoriesPanelProps) {
  // Category/tab/page live in the URL (?category=&tab=&page=) so the view is
  // deep-linkable and survives reload — synced via history.replaceState to
  // stay clear of the route's search validation.
  const initialParams = new URLSearchParams(window.location.search);
  const [selectedId, setSelectedId] = useState<number>(() => {
    const fromUrl = Number(initialParams.get("category"));
    return categories.some((c) => c.categoryId === fromUrl)
      ? fromUrl
      : (categories[0]?.categoryId ?? 0);
  });
  const [rightTab, setRightTab] = useState<"questions" | "summary">(
    initialParams.get("tab") === "summary" ? "summary" : "questions",
  );
  const [page, setPage] = useState(() => {
    const fromUrl = Number(initialParams.get("page"));
    return Number.isInteger(fromUrl) && fromUrl >= 1 ? fromUrl : 1;
  });

  const selected = categories.find((c) => c.categoryId === selectedId) ?? categories[0];
  const totalQuestions = selected?.questions.length ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalQuestions / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageQuestions = selected
    ? selected.questions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : [];
  const showingFrom = totalQuestions === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const showingTo = (safePage - 1) * PAGE_SIZE + pageQuestions.length;

  function syncUrl(patch: Record<string, string | null>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(patch)) {
      if (value == null) url.searchParams.delete(key);
      else url.searchParams.set(key, value);
    }
    window.history.replaceState(null, "", url.toString());
  }

  function selectCategory(categoryId: number) {
    setSelectedId(categoryId);
    setPage(1);
    syncUrl({ category: String(categoryId), page: null });
  }

  function selectRightTab(tab: "questions" | "summary") {
    setRightTab(tab);
    syncUrl({ tab: tab === "summary" ? "summary" : null });
  }

  function changePage(next: number) {
    const clamped = Math.min(Math.max(1, next), totalPages);
    setPage(clamped);
    syncUrl({ page: clamped > 1 ? String(clamped) : null });
  }

  function onCategoryKeyDown(e: React.KeyboardEvent) {
    const ids = categories.map((c) => c.categoryId);
    const index = ids.indexOf(selected?.categoryId ?? ids[0]!);
    let nextIndex: number | null = null;
    if (e.key === "ArrowDown") nextIndex = Math.min(ids.length - 1, index + 1);
    else if (e.key === "ArrowUp") nextIndex = Math.max(0, index - 1);
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = ids.length - 1;
    if (nextIndex == null) return;
    e.preventDefault();
    const nextId = ids[nextIndex]!;
    selectCategory(nextId);
    document.getElementById(`category-tab-${nextId}`)?.focus();
  }

  function onRightTabKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const next = rightTab === "questions" ? "summary" : "questions";
    selectRightTab(next);
    document.getElementById(`qa-detail-tab-${next}`)?.focus();
  }

  return (
      <div className="grid items-start gap-4 lg:grid-cols-[340px_1fr]">
        {/* Categories — tab list */}
        <div className="rounded-xl border border-border bg-card p-3 shadow-sm">
          <div className="px-2 pt-1 pb-3">
            <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Categories
            </h2>
          </div>
          <div
            className="space-y-1"
            role="tablist"
            aria-label="Categories"
            onKeyDown={onCategoryKeyDown}>
            {categories.map((category) => {
              const active = category.categoryId === selected?.categoryId;
              return (
                <button
                  key={category.categoryId}
                  id={`category-tab-${category.categoryId}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="qa-detail-panel-questions"
                  onClick={() => selectCategory(category.categoryId)}
                  className={`w-full rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background focus-visible:outline-none ${
                    active ? "bg-muted" : "hover:bg-muted/50"
                  }`}>
                  <span className="flex items-baseline justify-between gap-2">
                    <span
                      className={`text-sm ${
                        active
                          ? "font-semibold text-foreground"
                          : "font-medium text-foreground/80"
                      }`}>
                      {category.categoryName}
                    </span>
                    <span className="text-sm font-medium text-foreground tabular-nums">
                      {category.averageRating.toFixed(2)}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {category.weight.toFixed(0)}% weight
                  </span>
                  <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-primary/10">
                    <span
                      className="block h-full rounded-full bg-brand-accent"
                      style={{ width: `${Math.min(100, (category.averageRating / 5) * 100)}%` }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right panel — Questions | Summary */}
        <div className="min-w-0 rounded-xl border border-border bg-card shadow-sm">
          <div
            className="flex gap-6 border-b border-border px-5"
            role="tablist"
            aria-label="Category detail"
            onKeyDown={onRightTabKeyDown}>
            <button
              id="qa-detail-tab-questions"
              type="button"
              role="tab"
              aria-selected={rightTab === "questions"}
              aria-controls="qa-detail-panel-questions"
              onClick={() => selectRightTab("questions")}
              className={`-mb-px border-b-2 px-1 py-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none ${
                rightTab === "questions"
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent font-medium text-muted-foreground hover:text-foreground"
              }`}>
              Questions
            </button>
            <button
              id="qa-detail-tab-summary"
              type="button"
              role="tab"
              aria-selected={rightTab === "summary"}
              aria-controls="qa-detail-panel-summary"
              onClick={() => selectRightTab("summary")}
              className={`-mb-px border-b-2 px-1 py-3 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset focus-visible:outline-none ${
                rightTab === "summary"
                  ? "border-foreground font-semibold text-foreground"
                  : "border-transparent font-medium text-muted-foreground hover:text-foreground"
              }`}>
              Summary
            </button>
          </div>

          {rightTab === "questions" ? (
            <div
              id="qa-detail-panel-questions"
              role="tabpanel"
              aria-labelledby="qa-detail-tab-questions"
              className="px-5 py-4">
              <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                {selected?.categoryName}
              </h3>
              <div className="mt-1">
                {pageQuestions.map((question) => (
                  <div
                    key={question.questionId}
                    className="flex items-baseline justify-between gap-4 border-b border-border py-3 last:border-b-0">
                    <span className="min-w-0 text-sm break-words text-body">
                      {question.questionText}
                    </span>
                    <span className="shrink-0 text-sm font-medium text-foreground tabular-nums">
                      {question.averageRating.toFixed(2)}
                    </span>
                  </div>
                ))}
                {pageQuestions.length === 0 ? (
                  <p className="py-6 text-sm text-muted-foreground">No questions in this category.</p>
                ) : null}
              </div>
              <div className="flex items-center justify-between pt-4">
                <p className="text-xs text-muted-foreground">
                  Showing {showingFrom}–{showingTo} of {totalQuestions}
                </p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    Page {safePage} of {totalPages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label="Previous page"
                    disabled={safePage <= 1}
                    onClick={() => changePage(safePage - 1)}>
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="size-7"
                    aria-label="Next page"
                    disabled={safePage >= totalPages}
                    onClick={() => changePage(safePage + 1)}>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div
              id="qa-detail-panel-summary"
              role="tabpanel"
              aria-labelledby="qa-detail-tab-summary"
              className="p-5">
              {summarySlot}
            </div>
          )}
        </div>
      </div>
  );
}

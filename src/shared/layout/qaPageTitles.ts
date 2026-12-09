/**
 * Titles for the QA list pages, shown as an `<h1>` in the app topbar beside
 * the sidebar trigger (those pages no longer render their own title +
 * description blocks). Sub-pages — form builder, report detail — keep their
 * in-page headers because they present an entity (form name, teacher name),
 * not a static page title, so they are deliberately absent here.
 */
const QA_PAGE_TITLES: Record<string, string> = {
  "/qa/evaluation-types": "Evaluation Types",
  "/qa/forms": "Forms",
  "/qa/sessions": "Evaluation Sessions",
  "/qa/reports/track": "Track Evaluation",
  "/qa/reports/results": "Evaluation Reports",
};

/** Topbar title for a pathname, or null when the route has none (non-QA). */
export function qaPageTitleForPath(pathname: string): string | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return QA_PAGE_TITLES[normalized] ?? null;
}

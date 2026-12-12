/**
 * Titles for the list pages across portals, shown as an `<h1>` in the app
 * topbar beside the sidebar trigger (those pages no longer render their own
 * title + description blocks). Sub-pages — form builder, report detail,
 * evaluation taking — keep their in-page headers because they present an
 * entity (form name, teacher name), not a static page title, so they are
 * deliberately absent here.
 */
const PAGE_TITLES: Record<string, string> = {
  "/qa/evaluation-types": "Evaluation Types",
  "/qa/forms": "Forms",
  "/qa/sessions": "Evaluation Sessions",
  "/qa/reports/track": "Track Evaluation",
  "/qa/reports/results": "Evaluation Reports",
  "/admin/users": "Users",
  "/admin/invitations": "Invitations",
  "/admin/students": "Students",
  "/student/evaluations": "Evaluations",
};

/** Topbar title for a pathname, or null when the route has none. */
export function pageTitleForPath(pathname: string): string | null {
  const normalized =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return PAGE_TITLES[normalized] ?? null;
}

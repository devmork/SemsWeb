# SemsWeb — agent notes

School evaluation system frontend (React 19 + TypeScript + Vite, TanStack Router/Query, Zustand, Tailwind 4, shadcn-style UI). No backend in this repo: `../SemsApi` runs locally at `https://localhost:7278`. SemsWeb and SemsApi are separate git repos under `Sems/` — commit in each separately. Roles: `student` (takes evaluations), `qa` (forms/questions/sessions/reports), `admin` (users/students).

## Session start and end

- Re-list `docs/` and read what's relevant before coding. It holds `DESIGN.md` (design source) and `ARCHITECTURE.md`; both are gitignored and local-only, so contents change between machines/sessions. UI work: `DESIGN.md` plus tokens in `src/index.css`.
- At session end, save anything durable (decisions, root causes, gotchas, verification results, open items) to the Obsidian vault at `OBSIDIAN_VAULT_PATH`: `Projects/semsweb.md`, `Logs/YYYY-MM-DD - semsweb.md`, `Daily/YYYY-MM-DD.md`, `log.md`. If the env var is unset, say so in the handoff instead of guessing a path.

## Commands

```bash
npm install
npm run dev      # Vite, HTTPS via basic-ssl (accept the self-signed cert); @/ -> src/
npm run lint     # eslint . (flat config)
npm run build    # tsc -b && vite build
npm run preview
```

- No test runner or `npm test` script. Verify changes with `npm run lint` + `npm run build`.
- After adding, deleting, or moving route files, run `npx vite build` first so the TanStack plugin regenerates `src/routeTree.gen.ts`, then `npm run build`. `tsc -b` alone fails on a stale tree. Never hand-edit `routeTree.gen.ts`.
- Required env vars in `.env` (gitignored): `VITE_API_URL`, `VITE_GOOGLE_CLIENT_ID`, `VITE_GOOGLE_REDIRECT_URI`.

## Architecture (ESLint-enforced)

Dependency direction is a DAG: `routes → features → shared → components/ui`, enforced via `no-restricted-imports` in `eslint.config.js`.

- `src/routes/` — thin file routes only (search validation, guards, composition). Entrypoint wiring lives in `src/main.tsx` (QueryClient, router, `setUnauthorizedHandler`, Toaster); there is no `src/app/` layer.
- `src/features/` — domain logic by audience: `qa/{evaluation-types,forms,reports,sessions}`, `student/evaluations`, `admin/{students,users}`, plus top-level `auth/` (all roles use it). Feature shape: `components/`, `hooks/`, `services/*Service.ts`, `types.ts`, `index.ts` barrel, plus `stores/`, `constants.ts`, `guards.ts` when needed.
- Import features only through barrels (`@/features/auth`, `@/features/qa/sessions`). Deep imports (`@/features/**/components/**`, etc.) are banned everywhere, including routes. Role folders are isolated from each other: if two roles need the same logic, move it to `src/shared/`. Declared exceptions: `student/evaluations → auth`, `qa/reports → qa/sessions`, `qa/track → qa/forms, qa/sessions, qa/reports` (the student detail loads the session's form live and reuses report rows/labels), and the two shell files named in the ESLint override (`shared/layout/AuthenticatedLayout.tsx`, `AppSidebarFooter.tsx`) may import `auth`.
- `src/shared/` — reusable infra: `api/client.ts` (axios + tokens), `lib/` (`home.ts`, `utils.ts` cn), `config/navigation/` (role nav arrays), `layout/` (app shell), `types/user.ts`.
- `src/components/ui/` — shadcn primitives (`@base-ui/react` + `cva` + `cn` from `@/shared/lib/utils`). `src/components/animate-ui/` — animate-ui components; note they import `cn` from the `cn` npm package, not from shared utils. `components.json` aliases (`@/lib/utils`, `@/lib`, `@/hooks`) do not match the actual tree — verify paths before running `shadcn add`.

## Data and auth

- Server state via TanStack Query; client state via Zustand colocated with its feature. Axios only inside feature service files — hooks call services. Mutations invalidate via the query-keys factory pattern (e.g. `evaluationKeys` in `student/evaluations/hooks/useEvaluations.ts`).
- API prefixes are inconsistent (`/api/evaluation/...`, `/api/auth/...`, `/admin/users`). Check the backend contract in `../SemsApi` before adding endpoints. ASP.NET serializes camelCase and binds bodies case-insensitively.
- Bearer tokens in localStorage (`sems.accessToken` / `sems.refreshToken` via `tokenStore` in `shared/api/client.ts`), attached on every request. Refresh is `POST /api/auth/refresh` with `{ refreshToken }` in the body, deduped through a shared promise. This is a documented XSS deviation mitigated by the CSP in `vercel.json` — do not reintroduce cookie handling.
- `restoreSession()` resolves `null` immediately when no token exists (no doomed request) and caches the check per token. The dev mock user in `guards.ts` is commented out — dev uses real auth. Guards: `requireAuth`, `requireRole(...)`, `redirectIfAuthenticated` in `features/auth/guards.ts`; home paths via `homePathFor` in `shared/lib/home.ts` (admin→`/admin/users`, qa→`/qa/evaluation-types`, student→`/student/evaluations`). Always normalize roles through `toUserRole()` in `authService.ts`. Feature-local code imports the auth store relatively (`./stores/auth.store`) to avoid barrel cycles; other layers use `@/features/auth`.
- Google callback redirects to `/?code=…`; `acceptAuthRedirect()` exchanges it at `POST /api/auth/exchange` and strips the code from the URL.
- Sign-in only: there is no `/signup` route or `SignupCard` (removed). Admin registers student accounts. Do not re-add self-service sign-up UI without a product decision.

## UI notes

- Design tokens live in `src/index.css` (`:root` / `.dark` OKLCH, exposed via `@theme inline`). Use semantic tokens; no raw hex in components.
- Sign-in screen: `AuthLayout` left panel shows `/backgrounds/dmc-building.webp` under a dark gradient, with the school seal over a `.seal-glow` pulsing halo (keyframes in `index.css`, reduced-motion aware). The panel is clipped by the SVG `#auth-panel-curve` semi-S divider — keep the id and clip definition in sync, and keep the root `bg-background` so the revealed strip blends into the form panel. The seal image needs `w-full` on its column or `justify-center` measures against the text block, not the panel.
- Icons: `lucide-react` (Tabler icons are also installed).
- Commits use conventional style: `feat(qa):`, `fix(auth):`, `style(css):`.

## Pitfalls

- Session Year Levels uses shadcn `Select multiple` with `number[]` values (the backend accepts a list). The custom `YearLevelCombobox` was removed — do not revive it.
- Production CSP in `vercel.json` allows `connect-src` only to `https://semsapi.runasp.net`. The local API works under `npm run dev` but not under a production preview.
- `.env`, `docs/`, `specs/`, `.specify/`, `.claude/`, `CLAUDE.md` are gitignored and local-only. Re-read them each session; do not assume contents from memory or another machine.
- `public/backgrounds/dmc-building.webp` is ~1.6 MB. Optimize it if login LCP becomes a concern.

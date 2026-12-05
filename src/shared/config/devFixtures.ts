/**
 * TEMPORARY DEV SWITCH — remove once `SemsApi` is up and trusted.
 *
 * `true`  → feature services answer from local fixtures; no HTTP request is
 *           made. Use this when the API is unavailable so screens still render.
 * `false` → every service talks to `VITE_API_URL` exactly as before.
 *
 * Flip this one line to move the whole app between fixture and live mode.
 */
export const USE_FIXTURES = true;

# Project memory

## Product intent & audience

- Winter Help Connect: full-stack app connecting winter clothing donors with people in need.
- Users: donors, receivers, and admins; each gets a role-based dashboard (admin, donor, receiver).
- Stack: Vite + React frontend; Supabase for authentication/backend (auth service and auth context exist in `src/`).
- Three demo accounts (admin, donor, receiver) exist in Supabase, plus seeded donations and request data; credentials surfaced in-app on the login page, not stored in memory.

## Brand personality & voice

- Community-focused, warm, and trustworthy; tone should be helpful and encouraging for both donors and recipients.

## Visual design & UX direction

- Built with JSX + Tailwind CSS + Lucide React icons (per `.bolt/prompt` conventions; no extra UI/icon packages without explicit request).
- Imports use `@/` path alias (maps to `src/`); avoid deep relative imports.

## Decisions, constraints & rationale

- Authentication handled via a dedicated auth service + shared auth context (login state in context, not per-page); Supabase client lives in its own module, separate from the auth service.
- Avoid circular/self-referential imports — earlier bug involved bad import paths in the auth service and a mistyped property in the auth context; keep type-checking and production build clean.
- Blank-page crash (fixed): the Supabase client was created with an undefined URL because env vars were read only as `VITE_SUPABASE_URL` while the sandbox provides non-prefixed `SUPABASE_URL`/`SUPABASE_ANON_KEY` (Vite doesn't expose non-`VITE_` vars to the browser). Client config now accepts both naming styles and shows a clear setup message instead of crashing if settings are missing.
- Sandbox has no `.env` file and no credentials in shell env; connection settings are injected by the platform — a preview restart/reload may be needed after config changes for them to take effect.
- S3 image uploads planned per project summary; not yet implemented.

## Open questions & assumptions

- Exact role definitions and dashboard feature scope per role are not yet confirmed.
- AWS S3 upload implementation details (config, auth flow for uploads) still to be established.
- Whether receivers/donors can hold both roles or are fixed per account is undetermined.
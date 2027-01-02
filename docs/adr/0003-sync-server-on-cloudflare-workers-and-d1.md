# The Sync server runs on Cloudflare Workers and D1, in this repository

The app is static files on GitHub Pages, so the remote copy needs its own host, and code on the server has to check the Sync key. We chose a Cloudflare Worker with a D1 (SQLite) database: it is free at this scale, never pauses, is written and tested in TypeScript like the app, and can run on a schedule if Web Push notifications come later.

## Considered Options

- **Supabase (Postgres).** Rejected: free projects pause after about a week without activity, and the key check would live in database functions.
- **Firebase Firestore.** Rejected: its offline sync would replace Dexie and the repository layer, and its anonymous auth gives each install its own identity, which conflicts with the Sync key.
- **A separate repository, or npm workspaces.** Rejected for now: the app and the server share the sync contract, so one repository keeps both sides of a change in one pull request. Splitting is possible later.

## Consequences

- The server code lives in `server/` and may depend only on `src/domain/`, where the sync contract types live. ESLint enforces it.
- The server is deployed by its own hand-run GitHub Actions workflow, with a Cloudflare API token stored as a repository secret.
- The server accepts requests only from the GitHub Pages origin, and from `localhost` in development. The app reads the server URL from `VITE_SYNC_URL`.

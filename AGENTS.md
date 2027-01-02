# Daily Quote

Offline PWA for one user, on their own iPhone: one quote per day, mark it as read, keep favorites. Built to be used and to practice frontend and PWA development.

## Always-Active Skills

At the start of every conversation and after any context compaction, load the `caveman` skill using the `skill` tool before responding. Keep caveman mode (full intensity) active for all responses unless told `stop caveman` or `normal mode`.

Caveman applies to chat only. Write code, comments, docs, commits and pull requests in normal English.

## Working with the user

- User (Guilherme) is an experienced Java/backend developer. This is their first frontend and PWA project.
- The agent writes all the code, test-first, one layer at a time. The user decides and reviews.
- Briefly explain new TypeScript, React and PWA concepts, comparing with Java.
- Ask about any unsettled choice that affects behavior, data, architecture or appearance. Do not guess. Report purely mechanical choices at the review.

## Documents

- [Design spec](docs/specs/design.md): the source of truth for behavior and design, as built.
- [Mockup](docs/specs/mockup.html): the screens.
- [System diagram](docs/architecture.puml): PlantUML.
- [Publishing](docs/publishing.md): deploying and installing on the iPhone.
- [Glossary](CONTEXT.md): the domain language. Use its terms in code, docs and chat.
- [Decisions](docs/adr/): architecture decision records. Read the relevant ones before changing sync.

When behavior or design changes, update the spec in the same commit. Read only the sections you need. Do not rewrite or reformat these documents unless asked.

## Code style

- No file header comments (file name, project, author, creation date).
- TypeScript `strict` with `noUncheckedIndexedAccess`.
- Prettier: single quotes, 100 columns.
- Plain CSS with custom properties. No Tailwind or component library.

## Architecture

| Folder                | Contains                             | May depend on           |
| --------------------- | ------------------------------------ | ----------------------- |
| `src/domain/`         | Pure TypeScript rules and types      | Nothing                 |
| `src/application/`    | Use cases and ports                  | `domain`                |
| `src/infrastructure/` | Dexie, quote file, clock, randomness | `application`, `domain` |
| `src/ui/`             | React screens and components         | `application`, `domain` |
| `src/main.tsx`        | Composition root                     | Everything              |

- ESLint enforces the boundaries. Do not disable or loosen a rule to get code through.
- `domain` and `application` get time and randomness from the injected `Clock` and `RandomSource`.
- Keep the UI thin. Logic belongs in `domain` and `application`.

## Rules that must not break

- A day is the **local** calendar date (`YYYY-MM-DD`), never UTC. Do not parse such a string with `new Date(string)`.
- Today's quote does not change during the day, including after a reload or an update. The only exceptions, once sync exists, are when the app links and when another Linked app picked first (ADR 0002).
- A deployed update never loses user data. Schema changes use Dexie versioned migrations.
- Quote IDs are permanent: never change or reuse one.
- The app never needs the network. Only a Linked app makes requests, only to the Sync server, and the UI never waits for them. System fonts only.
- A sync never removes Owner data because of missing local data. Only explicit user actions, recorded while Linked, can remove.

## Token budget

Keep sessions cheap.

- One small step at a time. Stop when it is done; do not start extra work.
- If the same problem survives 2 fix attempts, stop, report what you tried and ask.
- Read only the files you need. Filter long build and test output.
- Prompt before launching subagents, unless the user specifically asks.

## Git

- Each plan task ends with a review checkpoint: show the changes and test output, then wait. After approval, make **one commit** for that task.
- Otherwise, commit **only when the user says so**.
- Push and open pull requests **only when the user says so**. Each needs its own instruction.
- Never amend, rebase or otherwise rewrite history.
- Branches: `type/short-description`, e.g. `feat/favorites-list`.
- Commits and PR titles: [Conventional Commits](https://www.conventionalcommits.org/), `type(scope): short description` with an optional scope, e.g. `feat(domain): add quote selection rules`.
- Types: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`.

## Tech stack

| Area     | Choice                                                   |
| -------- | -------------------------------------------------------- |
| Runtime  | Node 24 LTS (`.nvmrc`), npm                              |
| Language | TypeScript `~6.0` (typescript-eslint does not support 7) |
| UI       | React 19, Vite 8, React Router 8 with hash routing       |
| Storage  | Dexie 4 (IndexedDB), on the device                       |
| PWA      | `vite-plugin-pwa` (Workbox)                              |
| Tests    | Vitest, React Testing Library, `fake-indexeddb`          |
| Hosting  | GitHub Pages, deployed by GitHub Actions                 |
| Target   | iPhone 16e, installed on the Home Screen                 |

- Sync server: Cloudflare Workers + D1. No accounts: an optional Sync key identifies the Owner.
- No new dependencies beyond the plan unless the user approves.
- UI text in English, dark theme only.

## Commands

Run from the repository root:

```sh
npm ci                        # install
npm run dev                   # development server
npm test                      # all tests, in the Pacific/Auckland zone
npm test -- tests/domain      # one folder or file
npm run check                 # lint, typecheck, test and build
```

Run `npm run check` before presenting a task for review. Always run tests through `npm`, so the time zone is set.

## Current state

- As of 2026-12-31: the MVP is complete (all 12 plan tasks; the finished plan was removed from `docs/`, and Git history keeps it). The app icon is the quotation mark. The app is live at `https://gibs-11.github.io/daily-quote/`, deployed only by running the workflow by hand (`docs/publishing.md`). The collection has 367 quotes.
- Remote `origin` is `github.com/gibs-11/daily-quote`.

Planned work, in order (decided on 2027-01-01; sync is not built yet):

1. **Favorite only after reading.** The star appears only once today's quote is marked as read today. Before that it is hidden but keeps its space, then fades in. The application layer enforces the rule. Existing favorites stay.
2. **Sync designs.** Variants of a quiet `Sync` link at the bottom of Favorites and of the Sync screen (Unlinked, Linked, errors), for the user to choose.
3. **Sync plan and implementation**, following [ADR 0001](docs/adr/0001-opt-in-sync-key-instead-of-login.md), [ADR 0002](docs/adr/0002-sync-an-outbox-of-user-actions.md) and [ADR 0003](docs/adr/0003-sync-server-on-cloudflare-workers-and-d1.md). Update the spec as each part is built.

Open issues (remove each once fixed):

- None.

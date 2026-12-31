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

- [Design spec](docs/specs/2026-12-28-daily-quote-design.md): approved. The source of truth for behavior and design.
- [Implementation plan](docs/plans/2026-12-28-daily-quote.md): tasks, interfaces and test cases.
- [Visual mockup](docs/specs/2026-12-28-daily-quote-mockup.html): the screens.

Read only the section for the current task. Do not rewrite or reformat these documents unless asked.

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
- Today's quote does not change during the day, including after a reload or an update.
- A deployed update never loses user data. Schema changes use Dexie versioned migrations.
- Quote IDs are permanent: never change or reuse one.
- The app makes no network requests at runtime and uses system fonts only.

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
| Storage  | Dexie 4 (IndexedDB), on device only                      |
| PWA      | `vite-plugin-pwa` (Workbox)                              |
| Tests    | Vitest, React Testing Library, `fake-indexeddb`          |
| Hosting  | GitHub Pages, deployed by GitHub Actions                 |
| Target   | iPhone 16e, installed on the Home Screen                 |

- No backend, no accounts, no sync.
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

- As of 2026-12-31: plan Tasks 1 to 12 are done. The app icon is the quotation mark (`docs/specs/2026-12-31-app-icon-design.md`). The app is live at `https://gibs-11.github.io/daily-quote/`, deployed only by running the workflow by hand (`docs/publishing.md`). Task 12 is done: 367 quotes. All plan tasks are complete.
- Remote `origin` is `github.com/gibs-11/daily-quote`.

Open issues (remove each once fixed):

- `docs/.DS_Store` is tracked by Git, although `.gitignore` lists `.DS_Store`.

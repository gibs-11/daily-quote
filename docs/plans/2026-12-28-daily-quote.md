# Daily Quote MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Daily Quote MVP as an offline, installable PWA for iPhone. It shows one quote per local day, supports "Mark as read" and favorites, and stores all user data in IndexedDB on the device.

**Architecture:**
- **Domain:** Pure TypeScript rules for dates, selection and formatting.
- **Application:** Use cases that depend only on ports, including repositories, a clock and a random source.
- **Infrastructure:** Adapters for Dexie/IndexedDB, the bundled JSON quotes and the system clock and random source.
- **UI:** A thin React layer that receives an `AppServices` object from the composition root in `src/main.tsx`.
- **Boundaries:** ESLint enforces the layer boundaries.

**Tech Stack:**
- **Runtime and build:** Node 24 LTS, npm, TypeScript `~6.0`, React 19 and Vite 8.
- **Libraries:** React Router 8 with hash routing, Dexie 4 and vite-plugin-pwa 2.
- **Testing:** Vitest 5, React Testing Library and fake-indexeddb.
- **Linting and formatting:** ESLint 10 with typescript-eslint, and Prettier.

**Spec:** `docs/specs/2026-12-28-daily-quote-design.md` (approved). The visual reference is `docs/specs/2026-12-28-daily-quote-mockup.html`.

## Approved changes

Guilherme approved these on 2026-12-28. Where they differ from the text below, they take precedence.

- **Tooling (Task 1):**
  - The Prettier settings live in the `prettier` key of `package.json`. There is no `.prettierrc.json`.
  - `@types/node@^24` and `@testing-library/dom` are also development dependencies.
  - `.prettierignore` excludes `docs/specs` and `docs/plans`. `.gitignore` also lists `.DS_Store`.
  - `src/domain` may import only from inside `domain`, with no dynamic imports and no browser globals.
  - The project has a short `README.md`. Task 11 adds a link to `docs/publishing.md`.
- **Stale pick (Tasks 5 and 7):** `DailyPickRepository.replace(pick)` becomes `replaceStale(pick: DailyPick, staleQuoteId: QuoteId): Promise<DailyPick>`.
  - It atomically saves `pick` only if the stored pick for that date still refers to `staleQuoteId`. It returns the pick that is stored afterwards, and `getTodayQuote` uses that one.
  - Concurrent `getTodayQuote` calls with a stale pick must return the same quote. Test this in Task 5 and in the repository contract.
- **Tap after midnight (Tasks 5, 6 and 8):** `acknowledgeToday` also receives the date shown on screen: `acknowledgeToday(deps, shownDate: LocalDate)`, and `AppServices.acknowledgeToday(shownDate: LocalDate)`. If the local date is no longer `shownDate`, it stores no acknowledgement and returns the new day's view.
- **Icons (Task 10):**
  - Do not use the plain `minimal-2023` preset, which pads the Apple and maskable icons with white. Use a config file with a `#14181D` background and no padding, kept outside the repository root.
  - Also add `workbox-window` and `workbox-build` as development dependencies.
- **Publishing (Task 11):** The `origin` remote already exists, so write `docs/publishing.md` for the existing repository.
- **Manual deploys (Task 11, 2026-12-31):** The workflow runs only on `workflow_dispatch`, not on every push to `main`, so documentation pushes don't deploy. The deploy job runs only for `main`.
- **Status bar and stretch (after Task 12, 2026-12-31):** `index.html` has no `apple-mobile-web-app-status-bar-style` tag. `.screen` is `position: fixed; inset: 0` with the `--bg` background, and `html` has `overscroll-behavior: none`. `tests/ui/appShell.test.ts` guards this. Reason: on iOS 26 and later, `black-translucent` makes the system blur the top of the installed app over the header, and the page stretched when dragged.
- **Load failure (Task 8):** If today's quote cannot be loaded, Today shows only this, styled as a quote: `Great things in life are worth waiting for. Today’s quote is clearly one of them.`
- **Browser (Tasks 8 to 10):** Use Safari instead of Chrome for the visual and offline checks, including the offline check in "done".
- **Updates (Task 10):** Call `registerSW({ immediate: true, onNeedReload: () => {} })`, so an update takes effect on the next launch (spec §9) instead of reloading the open page.
- **App icon (2026-12-31, after Task 10):** `public/icon.svg` shows the opening quotation mark instead of the Cascade mark. See `docs/specs/2026-12-31-app-icon-design.md`.
- **Build settings (Task 10):** `tsconfig.json` sets `skipLibCheck` and also includes `scripts`, where the icon config lives. The module preload polyfill is off, so the build has no `fetch` call of its own.

## Global Constraints

- **Project root:** The root of the Git repository that Guilherme created. It contains `docs/`. All paths in this plan are relative to that root.
- **Git:**
  - Guilherme creates the repository before Task 1. If `git rev-parse --show-toplevel` fails, stop and ask him to create it.
  - Every task ends with a **Review checkpoint**. Stop, present the changed files, test output and any decisions to Guilherme, and wait for his approval.
  - **After approval**, make one commit for that task with a Conventional Commit message, for example `feat(domain): add quote selection rules`. Then start the next task.
  - Never push, add remotes, amend or rebase.
- **Decisions:** If a choice that the spec doesn't settle affects behavior, data, architecture or appearance, **ask Guilherme**. Report purely mechanical choices at the checkpoint.
- **Node:**
  - Guilherme installs Node 24 LTS on the machine. Before Task 1, check that `node -v` prints `v24.x`. If it doesn't, stop and ask him.
  - `.nvmrc` contains `24`.
  - React Router 8 requires Node `>=22.22`.
- **TypeScript:**
  - Pin TypeScript to `~6.0`.
  - typescript-eslint supports `<6.1`, so do **not** use TypeScript 7.
- **Strictness:** `strict`, `noUncheckedIndexedAccess`.
- **Dates:**
  - A day is the **local** calendar date, `YYYY-MM-DD`, never UTC.
  - The display format is `dd.mm.yyyy`.
- **Timestamps:** Store all timestamps as **epoch milliseconds**, `number`.
- **Layer rules:**
  - `domain` imports nothing from other layers or libraries.
  - `application` imports only `domain`.
  - `ui` never imports `infrastructure` or `dexie`.
  - `domain` and `application` never call `Date.now()`, `new Date()` with no arguments or `Math.random()`.
- **Network:** The app makes no runtime network requests.
- **Fonts:** Use only system fonts:
  - `ui-serif, 'New York', Georgia, serif`
  - `system-ui, -apple-system, sans-serif`
  - `ui-monospace, 'SF Mono', Menlo, monospace`
- **Theme:** Dark only.
- **Design tokens:**
  - `--bg #14181D`
  - `--surface #1B2128`
  - `--text #E7E3DA`
  - `--muted #8A929B`
  - `--faint #6E767F`
  - `--line #4A525B`
  - `--accent #9DB4A0`
  - `--quote-mark #6F8A75`
  - `--danger #A8665A`
  - `--icon #C9C3B6`
- **Exact copy:**
  - Today button labels: `Mark as read`, `Read today`
  - Read-before label: `READ BEFORE · dd.mm.yyyy`
  - Favorites title: `Favorites`
  - Back button labels: `‹ Today`, `‹ Favorites`
  - Swipe hint: `Swipe left to remove.`
  - Remove action: `Remove`
  - Empty-state title: `Nothing here yet`
  - Empty-state text: `Quotes you star will rest here.`
  - Saved-date label: `SAVED dd.mm.yyyy`
  - Missing values: `Unknown`, `Year unknown`
- **Accessible names (used by tests):**
  - Header button: `Favorites`
  - Star toggle: `Add to favorites` or `Remove from favorites`, with `aria-pressed`
  - Acknowledgement button: `Mark as read`, or `Read today` when disabled
  - Back links: `Today`, `Favorites`
  - Swipe action: `Remove`
- **Touch and motion:** Touch targets must be at least 44 × 44 px. Respect `prefers-reduced-motion`.
- **Tests:** Run with `TZ=Pacific/Auckland`, which is UTC+13 in December, so any accidental UTC date logic fails.

## Review Focus

These are the failure modes most likely to affect someone using the app. Each one is tested in the task named on the right.

1. **First launch in React StrictMode or with two concurrent `getTodayQuote` calls.** Both calls must return the **same** quote, and only one pick is stored. Tested in Task 5 and Task 7.
2. **Double-tapping "Mark as read".** The app stores exactly one acknowledgement for that day and doesn't throw an error. Tested in Task 5 and Task 7.
3. **Opening the app between local midnight and UTC midnight.** The app uses the local date. Tested in Task 2 and Task 5.
4. **App left open across midnight or resumed from the app switcher on a new day.** Today switches to the new day's quote. Tested in Task 8.
5. **Vertical scrolling in Favorites.** Scrolling must not reveal the Remove action; only a mostly horizontal left swipe does. Tested in Task 9.

---

## File Structure

```text
daily-quote/
├── .nvmrc  package.json  tsconfig.json  vite.config.ts  eslint.config.js  .prettierrc.json  .gitignore  index.html
├── .github/workflows/deploy.yml                 (Task 11)
├── docs/publishing.md                           (Task 11)
├── public/icon.svg + generated PNG icons        (Task 10)
├── src/
│   ├── domain/
│   │   ├── localDate.ts      LocalDate type and calendar arithmetic
│   │   ├── formatting.ts     Author, year and attribution display rules
│   │   ├── quote.ts          Quote model and parseQuotes validation
│   │   ├── records.ts        DailyPick, Acknowledgement, Favorite
│   │   └── selection.ts      selectQuote, latestAcknowledgementBefore
│   ├── application/
│   │   ├── ports.ts          Repository, catalog, clock and random interfaces; AppDeps
│   │   ├── today.ts          getTodayQuote, acknowledgeToday
│   │   ├── favorites.ts      toggle, remove, list and get favorites
│   │   └── services.ts       AppServices and createAppServices
│   ├── infrastructure/
│   │   ├── db.ts             Dexie schema
│   │   ├── dexieRepositories.ts
│   │   ├── quoteCatalog.ts   createQuoteCatalog, bundledQuotes
│   │   └── system.ts         systemClock, mathRandom, requestPersistentStorage
│   ├── ui/
│   │   ├── services.tsx      ServicesProvider and useServices
│   │   ├── App.tsx           Hash router and routes
│   │   ├── useToday.ts       Loads Today and reloads on visibility or midnight
│   │   ├── components/       icons.tsx, QuoteBlock.tsx, SwipeToRemove.tsx
│   │   ├── screens/          TodayScreen.tsx, FavoritesScreen.tsx, FavoriteDetailScreen.tsx
│   │   └── styles/           tokens.css, app.css
│   ├── data/quotes.json
│   └── main.tsx              Composition root
└── tests/
    ├── setup.ts
    ├── support/              inMemoryRepositories.ts, fakes.ts, repositoryContract.ts, renderApp.tsx
    ├── domain/  application/  infrastructure/  ui/  data/
```

---

### Task 1: Project setup and tooling

**Files:**
- **Create:**
  - `.nvmrc`
  - `package.json`
  - `tsconfig.json`
  - `vite.config.ts`
  - `eslint.config.js`
  - `.prettierrc.json`
  - `.gitignore`
  - `index.html`
  - `src/main.tsx`
  - `tests/setup.ts`
  - `tests/smoke.test.tsx`

**Interfaces:**
- **Produces:**
  - The npm scripts `dev`, `build`, `preview`, `test`, `test:watch`, `lint`, `typecheck`, `format` and `check`.
  - Test setup that loads `@testing-library/jest-dom/vitest` and `fake-indexeddb/auto`.

- [ ] **Step 1: Check the environment.** Run `node -v` and `git rev-parse --show-toplevel`. Expected: `v24.x` and the repository root. If either fails, stop and ask Guilherme.
- [ ] **Step 2: Write the project files.** Write the files by hand instead of using `npm create vite`, because the folder already contains `docs/`.
  - **`package.json`:**
    - Set `"private": true` and `"type": "module"`.
    - Add these scripts:
      - `"dev": "vite --host"`
      - `"build": "tsc --noEmit && vite build"`
      - `"preview": "vite preview --host"`
      - `"test": "TZ=Pacific/Auckland vitest run"`
      - `"test:watch": "TZ=Pacific/Auckland vitest"`
      - `"lint": "eslint ."`
      - `"typecheck": "tsc --noEmit"`
      - `"format": "prettier --write ."`
      - `"check": "npm run lint && npm run typecheck && npm test && npm run build"`
  - **`tsconfig.json`:**
    - Settings: `target ES2022`, `module ESNext`, `moduleResolution bundler`, `jsx react-jsx`, `strict`, `noUncheckedIndexedAccess`, `resolveJsonModule` and `noEmit`.
    - Types: `["vite/client", "vitest/globals"]`.
    - Include: `["src", "tests", "vite.config.ts"]`.
  - **`vite.config.ts`:** Use `defineConfig` from `vitest/config` with `plugins: [react()]`. Set `base: process.env.BASE_PATH ?? '/'`. Add `test: { environment: 'jsdom', globals: true, setupFiles: ['tests/setup.ts'] }`.
  - **`index.html`:** Use `lang="en"`, the title `Daily Quote`, a `#root` element and a script for `/src/main.tsx`.
  - **`src/main.tsx`:** For now, render `<p>Daily Quote</p>` into `#root`.
  - **`.gitignore`:** Add `node_modules`, `dist`, `dev-dist`, `coverage` and `.superpowers`. If the file already exists, merge these entries into it.
- [ ] **Step 3: Install dependencies.**
  - Runtime dependencies: `npm i react@^19 react-dom@^19 react-router@^8 dexie@^4`.
  - Development dependencies: `npm i -D vite@^8 @vitejs/plugin-react@^6 typescript@~6.0 @types/react@^19 @types/react-dom@^19 vitest@^5 jsdom @testing-library/react@^16 @testing-library/user-event@^14 @testing-library/jest-dom fake-indexeddb@^6 eslint@^10 @eslint/js typescript-eslint@^8 eslint-plugin-react-hooks@^7 globals prettier@^3`.
  - Expected: no peer-dependency errors.
- [ ] **Step 4: Add ESLint boundary rules.** Write `eslint.config.js` as a flat config with `@eslint/js` recommended, `typescript-eslint` recommended and `react-hooks` recommended. Ignore `dist` and `dev-dist`. Add these overrides using `no-restricted-imports` patterns:

| Files | Forbidden imports |
|---|---|
| `src/domain/**` | `**/application/**`, `**/infrastructure/**`, `**/ui/**`, `react`, `react-*`, `react-router`, `dexie`, `dexie-*` |
| `src/application/**` | `**/infrastructure/**`, `**/ui/**`, `react`, `react-*`, `react-router`, `dexie`, `dexie-*` |
| `src/ui/**` | `**/infrastructure/**`, `dexie`, `dexie-*` |
| `src/infrastructure/**` | `**/ui/**`, `react`, `react-*` |

  For `src/domain/**` and `src/application/**`, also use `no-restricted-properties` to block `Date.now` and `Math.random`. Use `no-restricted-syntax` with the selector `NewExpression[callee.name='Date'][arguments.length=0]` to block `new Date()` with no arguments.
- [ ] **Step 5: Write the smoke test.** Create `tests/smoke.test.tsx` with two tests:
  - `expect(typeof indexedDB.open).toBe('function')`
  - Render `<p>Daily Quote</p>` and assert `expect(screen.getByText('Daily Quote')).toBeInTheDocument()`.
- [ ] **Step 6: Run the checks.** Run `npm run check`. Expected: lint passes, typecheck passes, 2 tests pass and `dist/` is built.
- [ ] **Step 7: Prove the boundary rule works.**
  1. Create `src/domain/__violation.ts` containing `import 'react'; export const x = Math.random();`.
  2. Run `npm run lint`. Expected: **two** errors, one for `no-restricted-imports` and one for `no-restricted-properties`.
  3. Delete the file and run `npm run lint`. Expected: it passes.
- [ ] **Step 8: Review checkpoint, then commit after approval.**

---

### Task 2: Domain dates and display formatting

**Files:**
- **Create:**
  - `src/domain/localDate.ts`
  - `src/domain/formatting.ts`
  - `src/domain/quote.ts` (type only for now; Task 3 adds parsing)
  - `tests/domain/localDate.test.ts`
  - `tests/domain/formatting.test.ts`

**Interfaces:**
- **Produces:**
  - `type LocalDate = string & { readonly __brand: 'LocalDate' }`
  - `toLocalDate(instant: Date): LocalDate`. Uses the local `getFullYear/getMonth/getDate` methods, zero-padded.
  - `asLocalDate(iso: string): LocalDate`. Throws if the input is not `YYYY-MM-DD`.
  - `previousDay(date: LocalDate): LocalDate`
  - `msUntilNextLocalMidnight(instant: Date): number`
  - `formatDisplayDate(date: LocalDate): string`. Returns `dd.mm.yyyy`.
  - `type QuoteId = string`
  - `interface Quote { readonly id: QuoteId; readonly text: string; readonly author: string | null; readonly year: number | null; readonly tags: readonly string[] }`
  - `formatAuthor(author: string | null): string`
  - `formatYear(year: number | null): string`
  - `formatAttribution(q: Pick<Quote,'author'|'year'>): string`. Returns `Author, year`.
  - `formatCardAttribution(q: Pick<Quote,'author'|'year'>): string`. Returns `AUTHOR · YEAR` in uppercase.

- [ ] **Step 1: Write failing tests.** Tests run in Pacific/Auckland time.
  - `toLocalDate(new Date(2026, 11, 28, 0, 30))` → `'2026-12-28'`. In UTC, this instant is on 27 December.
  - `toLocalDate(new Date(2026, 11, 28, 23, 59))` → `'2026-12-28'`.
  - `previousDay('2026-01-01')` → `'2025-12-31'`.
  - `previousDay('2028-03-01')` → `'2028-02-29'`.
  - `msUntilNextLocalMidnight(new Date(2026, 11, 28, 23, 0))` → `3_600_000`.
  - `formatDisplayDate('2026-03-14')` → `'14.03.2026'`.
  - `asLocalDate('2026-3-14')` throws.
  - Formatting:
    - `formatYear(-400)` → `'c. 400 BC'`
    - `65` → `'c. 65'`
    - `1499` → `'c. 1499'`
    - `1500` → `'1500'`
    - `1866` → `'1866'`
    - `null` → `'Year unknown'`
    - `formatAuthor(null)` → `'Unknown'`
    - `formatAttribution({author:'Seneca',year:65})` → `'Seneca, c. 65'`
    - `formatAttribution({author:null,year:null})` → `'Unknown, Year unknown'`
    - `formatCardAttribution({author:'Lao Tzu',year:-400})` → `'LAO TZU · C. 400 BC'`
- [ ] **Step 2: Confirm the tests fail.** Run `npm test -- tests/domain`. Expected: they fail because the modules are missing.
- [ ] **Step 3: Implement the functions.** Implement them with the signatures above. In `previousDay` and the midnight calculation, use local `new Date(y, m, d)` arithmetic. Never parse `YYYY-MM-DD` with `new Date(string)`, because it treats the date as UTC.
- [ ] **Step 4: Confirm the tests pass.** Run `npm test -- tests/domain`. Expected: they pass.
- [ ] **Step 5: Review checkpoint, then commit after approval.**

---

### Task 3: Quote parsing, validation and seed data

**Files:**
- **Modify:** `src/domain/quote.ts`
- **Create:**
  - `src/data/quotes.json`
  - `tests/domain/quote.test.ts`
  - `tests/data/quotes.test.ts`

**Interfaces:**
- **Consumes:** `Quote` and `QuoteId` from Task 2.
- **Produces:**
  - `class QuoteDataError extends Error { readonly problems: string[] }`
  - `parseQuotes(raw: unknown, options?: { minCount?: number }): Quote[]`. Defaults to `minCount: 1`. Throws `QuoteDataError` listing **all** problems.

- [ ] **Step 1: Write failing tests.**
  - **Valid input:** A valid two-item array parses, and `null` author and year are preserved.
  - **Invalid input:** Each case throws `QuoteDataError`, and its `problems` mention the offending index or ID:
    - The input is not an array.
    - The ID is duplicated.
    - The ID doesn't match `/^[a-z0-9]+(-[a-z0-9]+)*-\d{3}$/`. For example, `'Seneca-1'` is invalid.
    - The text is empty or only whitespace.
    - The author is `''`.
    - The year is `65.5`.
    - A tag is not kebab-case, such as `'Stoicism'`.
    - The input contains fewer entries than `minCount`.
  - **Multiple errors:** Two bad entries produce two problems.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement `parseQuotes`.** Implement it in `src/domain/quote.ts` by collecting problems and then throwing once.
- [ ] **Step 4: Create the seed file.** Write `src/data/quotes.json` with exactly these 10 entries:

| id | text | author | year | tags |
|---|---|---|---|---|
| `seneca-001` | We suffer more often in imagination than in reality. | Seneca | 65 | stoicism, fear |
| `marcus-aurelius-001` | Waste no more time arguing about what a good man should be. Be one. | Marcus Aurelius | 180 | stoicism, virtue |
| `epictetus-001` | First say to yourself what you would be; and then do what you have to do. | Epictetus | 108 | stoicism, purpose |
| `lao-tzu-001` | A journey of a thousand miles begins with a single step. | Lao Tzu | -400 | taoism, beginnings |
| `unknown-001` | Fall seven times, stand up eight. | null | null | proverb, resilience |
| `confucius-001` | Real knowledge is to know the extent of one's ignorance. | Confucius | -479 | confucianism, knowledge |
| `shakespeare-001` | There is nothing either good or bad, but thinking makes it so. | William Shakespeare | 1600 | literature, perception |
| `thoreau-001` | Rather than love, than money, than fame, give me truth. | Henry David Thoreau | 1854 | literature, truth |
| `dostoevsky-001` | Pain and suffering are always inevitable for a large intelligence and a deep heart. | Fyodor Dostoevsky | 1866 | literature, suffering |
| `ecclesiastes-001` | To every thing there is a season, and a time to every purpose under the heaven. | Ecclesiastes | null | scripture, time |

- [ ] **Step 5: Test the seed file.** In `tests/data/quotes.test.ts`, parse the file with `parseQuotes(quotesJson)`. Assert that `seneca-001` matches the table and that no two quote texts are equal when compared case-insensitively. The 365-entry check is added in Task 12.
- [ ] **Step 6: Confirm the tests pass.** Run `npm test`. Expected: all tests pass.
- [ ] **Step 7: Review checkpoint, then commit after approval.**

---

### Task 4: Selection rules

**Files:**
- **Create:**
  - `src/domain/records.ts`
  - `src/domain/selection.ts`
  - `tests/domain/selection.test.ts`

**Interfaces:**
- **Produces:**
  - `interface DailyPick { readonly date: LocalDate; readonly quoteId: QuoteId; readonly pickedAt: number }`
  - `interface Acknowledgement { readonly quoteId: QuoteId; readonly date: LocalDate; readonly acknowledgedAt: number }`
  - `interface Favorite { readonly quoteId: QuoteId; readonly favoritedAt: number }`
  - `selectQuote(input: { quotes: readonly Quote[]; acknowledgedIds: ReadonlySet<QuoteId>; yesterdayQuoteId: QuoteId | null; random: () => number }): Quote`
  - `latestAcknowledgementBefore(acks: readonly Acknowledgement[], today: LocalDate): LocalDate | null`

- [ ] **Step 1: Write failing tests.** Use quotes `a`, `b` and `c`. Use `random` stubs returning fixed values.
  - Selection only picks unacknowledged quotes. With `a` acknowledged and `random = () => 0`, it returns `b`. With `random = () => 0.99`, it returns `c`.
  - The selection index is `Math.floor(random() * pool.length)`, with the pool kept in catalog order.
  - When all quotes are acknowledged, the pool contains all quotes except yesterday's. With `yesterdayQuoteId='a'`, values `0` and `0.99` return `b` and `c`.
  - When all quotes are acknowledged and there is no pick for yesterday, the pool contains all three quotes.
  - When the catalog has one quote that was acknowledged and also picked yesterday, `selectQuote` returns that quote.
  - An empty catalog throws.
  - `latestAcknowledgementBefore`:
    - Acknowledgement dates `2026-03-14`, `2027-11-02` and `2027-12-28`, with today `2027-12-28` → `'2027-11-02'`.
    - An empty list → `null`.
    - Only today's acknowledgement → `null`.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement the functions.** Clamp the index to `pool.length - 1` to guard against `random()` returning `1`.
- [ ] **Step 4: Confirm the tests pass.**
- [ ] **Step 5: Review checkpoint, then commit after approval.**

---

### Task 5: Ports, in-memory adapters and Today use cases

**Files:**
- **Create:**
  - `src/application/ports.ts`
  - `src/application/today.ts`
  - `tests/support/fakes.ts`
  - `tests/support/inMemoryRepositories.ts`
  - `tests/application/today.test.ts`

**Interfaces:**
- **Consumes:** The domain types and functions from Tasks 2–4.
- **Produces in `ports.ts`:**
  - `QuoteCatalog { all(): readonly Quote[]; byId(id: QuoteId): Quote | undefined }`
  - `DailyPickRepository { findByDate(date: LocalDate): Promise<DailyPick | undefined>; saveIfAbsent(pick: DailyPick): Promise<DailyPick>; replace(pick: DailyPick): Promise<void> }`
    - `saveIfAbsent` atomically returns the already-stored pick when one exists.
  - `AcknowledgementRepository { addIfAbsent(ack: Acknowledgement): Promise<void>; findByQuote(quoteId: QuoteId): Promise<Acknowledgement[]>; acknowledgedQuoteIds(): Promise<Set<QuoteId>> }`
  - `FavoriteRepository { find(quoteId: QuoteId): Promise<Favorite | undefined>; put(f: Favorite): Promise<void>; remove(quoteId: QuoteId): Promise<void>; listNewestFirst(): Promise<Favorite[]> }`
  - `Clock { now(): Date }`
  - `RandomSource { next(): number }`
  - `AppDeps { catalog: QuoteCatalog; dailyPicks: DailyPickRepository; acknowledgements: AcknowledgementRepository; favorites: FavoriteRepository; clock: Clock; random: RandomSource }`
- **Produces in `today.ts`:**
  - `interface TodayView { date: LocalDate; quote: Quote; isReadToday: boolean; isFavorite: boolean; previouslyReadOn: LocalDate | null }`
  - `getTodayQuote(deps: AppDeps): Promise<TodayView>`
  - `acknowledgeToday(deps: AppDeps): Promise<TodayView>`
- **Produces in `tests/support`:**
  - `class FakeClock implements Clock { constructor(start: Date); set(d: Date): void }`
  - `class SequenceRandom implements RandomSource { constructor(values: number[]) }`. Returns values in order, then repeats the last value.
  - `InMemoryDailyPickRepository`, `InMemoryAcknowledgementRepository` and `InMemoryFavoriteRepository`
  - `createInMemoryCatalog(quotes: Quote[]): QuoteCatalog`
  - `makeDeps(overrides?: Partial<AppDeps>): AppDeps`. Uses `FIXTURE_QUOTES`, which contains copies of the seed entries `seneca-001`, `marcus-aurelius-001` and `lao-tzu-001` in that order, with `FakeClock(new Date(2026, 11, 28, 9, 0))` and `SequenceRandom([0])`. By default, the first unacknowledged quote, Seneca, is picked.

- [ ] **Step 1: Write failing tests.**
  - The first call persists a pick for `'2026-12-28'`. A second call returns the same quote even if `random` would choose differently.
  - **Review Focus 1:** `Promise.all([getTodayQuote(d), getTodayQuote(d)])`, with `SequenceRandom([0, 0.99])`, returns the same `quote.id` twice, and only one pick is stored.
  - A pick from a different day doesn't affect today's selection, and an acknowledged quote is not picked.
  - When every quote is acknowledged, yesterday's pick is excluded and the view has `previouslyReadOn` set to the latest earlier acknowledgement date.
  - A stale pick whose `quoteId` is no longer in the catalog is replaced with a valid quote.
  - `acknowledgeToday` sets `isReadToday` to `true`, and calling `getTodayQuote` afterward still returns `true`.
  - **Review Focus 2:** `Promise.all([acknowledgeToday(d), acknowledgeToday(d)])` stores exactly one acknowledgement for that quote and date.
  - **Review Focus 3:** With the clock at `new Date(2026, 11, 29, 0, 5)`, the view date is `'2026-12-29'`.
  - Changing the clock to the next day returns a new pick for the new date.
  - `isFavorite` reflects the favorites repository.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement the in-memory adapters.** Keep `saveIfAbsent` and `addIfAbsent` atomic by avoiding an `await` between the check and the write.
- [ ] **Step 4: Implement `getTodayQuote`.**
  1. Compute `today = toLocalDate(clock.now())`.
  2. Read `findByDate(today)`. If it exists and its quote is in the catalog, use it.
  3. Otherwise, call `selectQuote` with the acknowledged IDs, yesterday's pick ID from `findByDate(previousDay(today))` and `() => random.next()`.
  4. Store the new pick:
     - If there was a stale pick, call `replace`.
     - Otherwise, call `saveIfAbsent` and use the quote from **the returned stored pick**.
  5. Build the view from `findByQuote(quote.id)` and `favorites.find(quote.id)`.
- [ ] **Step 5: Implement `acknowledgeToday`.**
  1. Get the view.
  2. Call `addIfAbsent({ quoteId, date: view.date, acknowledgedAt })`.
  3. Return `getTodayQuote(deps)`.
- [ ] **Step 6: Confirm the tests pass.** Run `npm test` and `npm run lint`. Expected: both pass.
- [ ] **Step 7: Review checkpoint, then commit after approval.**

---

### Task 6: Favorites use cases and `AppServices`

**Files:**
- **Create:**
  - `src/application/favorites.ts`
  - `src/application/services.ts`
  - `tests/application/favorites.test.ts`
  - `tests/application/services.test.ts`

**Interfaces:**
- **Consumes:** `AppDeps`, `TodayView`, `getTodayQuote` and `acknowledgeToday` from Task 5.
- **Produces:**
  - `interface FavoriteEntry { quote: Quote; favoritedAt: number }`
  - `toggleFavorite(deps: AppDeps, quoteId: QuoteId): Promise<boolean>`. Returns the new state. Returns `false` and writes nothing when the quote ID is unknown.
  - `removeFavorite(deps: AppDeps, quoteId: QuoteId): Promise<void>`
  - `listFavorites(deps: AppDeps): Promise<FavoriteEntry[]>`. Returns entries newest first and hides unknown IDs without deleting their records.
  - `getFavorite(deps: AppDeps, quoteId: QuoteId): Promise<FavoriteEntry | null>`
  - `interface AppServices { getTodayQuote(): Promise<TodayView>; acknowledgeToday(): Promise<TodayView>; toggleFavorite(id: QuoteId): Promise<boolean>; removeFavorite(id: QuoteId): Promise<void>; listFavorites(): Promise<FavoriteEntry[]>; getFavorite(id: QuoteId): Promise<FavoriteEntry | null>; msUntilNextDay(): number }`
  - `createAppServices(deps: AppDeps): AppServices`. `msUntilNextDay` returns `msUntilNextLocalMidnight(deps.clock.now())`.

- [ ] **Step 1: Write failing tests.**
  - Toggling twice returns `true` and then `false`.
  - Toggling an unknown ID returns `false`.
  - The list is ordered newest first, using `favoritedAt` values set by advancing `FakeClock`.
  - Favoriting a quote again moves it to the top of the list.
  - A favorite with an unknown ID is hidden from `listFavorites`, and `getFavorite` returns `null` for it, but `favorites.find` still returns the record.
  - `removeFavorite` doesn't change picks or acknowledgements.
  - `services.msUntilNextDay()` at 23:00 returns `3_600_000`.
  - `createAppServices(deps).getTodayQuote()` returns the same result as `getTodayQuote(deps)`.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement the functions.**
- [ ] **Step 4: Confirm the tests pass.**
- [ ] **Step 5: Review checkpoint, then commit after approval.**

---

### Task 7: IndexedDB persistence with Dexie

**Files:**
- **Create:**
  - `src/infrastructure/db.ts`
  - `src/infrastructure/dexieRepositories.ts`
  - `src/infrastructure/quoteCatalog.ts`
  - `src/infrastructure/system.ts`
  - `tests/support/repositoryContract.ts`
  - `tests/infrastructure/dexieRepositories.test.ts`
  - `tests/application/inMemoryRepositories.test.ts`
  - `tests/infrastructure/quoteCatalog.test.ts`

**Interfaces:**
- **Consumes:** The ports from Task 5 and `parseQuotes` from Task 3.
- **Produces:**
  - `class DailyQuoteDb extends Dexie`. Database name `daily-quote`, `version(1).stores({ dailyPicks: 'date', acknowledgements: '++id, quoteId, date, &[quoteId+date]', favorites: 'quoteId, favoritedAt' })`.
  - `createDb(name?: string): DailyQuoteDb`
  - `DexieDailyPickRepository`, `DexieAcknowledgementRepository` and `DexieFavoriteRepository`. Each has `constructor(db: DailyQuoteDb)` and implements the ports.
  - `createQuoteCatalog(quotes: readonly Quote[]): QuoteCatalog`
  - `bundledQuotes(): Quote[]`. Imports `../data/quotes.json` and returns `parseQuotes(json)`.
  - `systemClock: Clock`, `mathRandom: RandomSource` and `requestPersistentStorage(): Promise<boolean>`. The last function resolves `false` if `navigator.storage?.persist` is missing or throws.
  - `describeRepositoryContract(name: string, make: () => Promise<{ dailyPicks; acknowledgements; favorites }>)`

- [ ] **Step 1: Write the shared contract tests.** Put one shared suite in `repositoryContract.ts`, like an abstract JUnit test class. It covers:
  - `findByDate` returns `undefined` for an empty repository.
  - **Review Focus 1:** Concurrent `saveIfAbsent` calls for the same date keep the first pick and return it to both callers.
  - `replace` overwrites a pick.
  - **Review Focus 2:** Concurrent `addIfAbsent` calls for the same quote and date store exactly one record and throw no error.
  - `acknowledgedQuoteIds` returns distinct IDs.
  - `findByQuote` returns all dates.
  - Favorites support `put`, `find` and `remove`, and `listNewestFirst` is ordered newest first.

  Run the suite for both implementations:
  - **In-memory:** `tests/application/inMemoryRepositories.test.ts`.
  - **Dexie:** `tests/infrastructure/dexieRepositories.test.ts`. Use `createDb(crypto.randomUUID())` so each test gets a fresh database.
- [ ] **Step 2: Test persistence across reopenings.** In the Dexie test file, write data, close the database, reopen it with the same name and read the same records. This simulates a reload or app update.
- [ ] **Step 3: Test the quote catalog.**
  - `createQuoteCatalog(...).byId('x')` returns `undefined` when the quote is missing.
  - `all()` preserves the input order.
  - `bundledQuotes()` contains `seneca-001`.
- [ ] **Step 4: Confirm the tests fail.**
- [ ] **Step 5: Implement the infrastructure.**
  - Implement `saveIfAbsent` and `addIfAbsent` inside `db.transaction('rw', table, …)` as a read-then-write sequence. IndexedDB serializes read-write transactions on the same store.
  - Return `acknowledgedQuoteIds` with `orderBy('quoteId').uniqueKeys()`.
- [ ] **Step 6: Confirm the tests pass.** Run `npm test` and `npm run lint`. Expected: both pass. If the shared contract passes for the in-memory adapters but fails for Dexie, the bug is in Dexie.
- [ ] **Step 7: Review checkpoint, then commit after approval.**

---

### Task 8: UI foundation and the Today screen

**Files:**
- **Create:**
  - `src/ui/services.tsx`
  - `src/ui/App.tsx`
  - `src/ui/useToday.ts`
  - `src/ui/components/icons.tsx`
  - `src/ui/components/QuoteBlock.tsx`
  - `src/ui/screens/TodayScreen.tsx`
  - `src/ui/styles/tokens.css`
  - `src/ui/styles/app.css`
  - `tests/support/renderApp.tsx`
  - `tests/ui/today.test.tsx`
- **Modify:** `src/main.tsx`, which becomes the composition root.

**Interfaces:**
- **Consumes:** `AppServices`, `TodayView`, the formatters and `formatDisplayDate`.
- **Produces:**
  - `ServicesProvider({ services, children })` and `useServices(): AppServices`
  - `App()`. A `HashRouter` with these routes:
    - `/` → Today
    - `/favorites` → Favorites, a placeholder until Task 9
    - `/favorites/:quoteId` → Favorite details, a placeholder until Task 9
  - `useToday(): { view: TodayView | null; error: Error | null; acknowledge(): Promise<void>; toggleFavorite(): Promise<void> }`
  - Icons: `StarIcon({ filled })`, `CascadeIcon()`, `CheckIcon()` and `BackIcon()`
  - `QuoteBlock({ quote, readBefore?: LocalDate | null, children? })`. Renders the read-before label, quotation mark, serif quote, rule and attribution, followed by `children`.
  - `renderApp(deps?: Partial<AppDeps>, route = '/')`. Renders `<ServicesProvider services={createAppServices(makeDeps(deps))}><App/></ServicesProvider>` with `window.location.hash = '#' + route`, and returns `{ deps, user }` from `userEvent.setup()`.

- [ ] **Step 1: Write failing tests.** Put them in `tests/ui/today.test.tsx`.
  - Today shows the quote text, `Seneca, c. 65` for a fixture equal to `seneca-001` and the header date `28.12.2026`. It shows the `Favorites` header button and an enabled `Mark as read` button.
  - Clicking `Mark as read` turns the button into a **disabled** `Read today` button. Rendering the app again keeps that state.
  - Clicking `Add to favorites` changes the button's name to `Remove from favorites`, with `aria-pressed="true"`.
  - If an acknowledgement for today's quote is seeded on `2026-03-14` and every fixture quote is acknowledged, Today shows `READ BEFORE · 14.03.2026`.
  - The `Favorites` header button navigates to `#/favorites`.
  - **Review Focus 4, visibility path:** Move `FakeClock` to `new Date(2026, 11, 29, 9, 0)`, set `document.visibilityState` to `'visible'` and dispatch `visibilitychange`. The header shows `29.12.2026`.
  - **Review Focus 4, timer path:** Use `vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })`. With the clock at 23:00, move `FakeClock` to the next day and advance timers by `3_600_000 + 1_000`. The header shows the new date.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement the UI foundation and Today screen.**
  - **Styles:** Implement tokens and global styles from the spec's tokens:
    - `body` uses `--bg`.
    - Content is limited to `max-width: 430px`, centered on desktop.
    - Use the safe-area paddings `env(safe-area-inset-*)`.
    - The quote area scrolls vertically when a quote is long.
  - **`useToday`:**
    - Load data on mount.
    - Reload when visibility becomes `visible`.
    - Set a timer for `services.msUntilNextDay() + 1000` and set it again after every load.
    - Clean up listeners and timers.
  - **Today screen layout:**
    - Header: date in monospace and a Cascade icon button.
    - Content: `QuoteBlock` with a star toggle as its child.
    - Bottom: a 64 px ring button, plus a label below it.
  - **Cascade icon:** Use three outlined stars stepping diagonally from top-left to bottom-right, with opacity `0.3`, `0.6` and `1`. Fill each star with `--bg`. Copy the SVG geometry from the mockup's `dq-stars-cascade` symbol.
  - **Composition root (`main.tsx`):**
    1. Create the database.
    2. Create the Dexie repositories.
    3. Create the catalog with `createQuoteCatalog(bundledQuotes())`.
    4. Create `createAppServices({ …, clock: systemClock, random: mathRandom })`.
    5. Call `void requestPersistentStorage()`.
    6. Render inside `<StrictMode>`.
- [ ] **Step 4: Confirm the tests pass.** Run `npm test` and `npm run lint`. Expected: both pass, including the rule that `ui` has no infrastructure imports. `main.tsx` is outside `src/ui`, so it can import infrastructure.
- [ ] **Step 5: Check visually.** Run `npm run dev`. In Chrome device mode at iPhone SE or 390 × 844, compare the screen with the mockup's three Today states. Take a screenshot for the checkpoint.
- [ ] **Step 6: Review checkpoint, then commit after approval.** Show the screenshot next to the mockup.

---

### Task 9: Favorites list, swipe to remove and details

**Files:**
- **Create:**
  - `src/ui/components/SwipeToRemove.tsx`
  - `src/ui/screens/FavoritesScreen.tsx`
  - `src/ui/screens/FavoriteDetailScreen.tsx`
  - `tests/ui/favorites.test.tsx`
- **Modify:**
  - `src/ui/App.tsx`, to replace the placeholder routes.
  - `src/ui/styles/app.css`.

**Interfaces:**
- **Consumes:** `useServices`, `QuoteBlock`, the icons, `formatCardAttribution` and `formatDisplayDate`.
- **Produces:** `SwipeToRemove({ onRemove: () => void, children })`.
  - The `Remove` button is rendered only while the item is open.
  - The item opens on `pointerup` when `dx < -40` and `|dx| > |dy|`.
  - When open, the item shifts by `-96px` and reveals a `--danger` background.
  - Tapping elsewhere or starting another swipe closes it.

- [ ] **Step 1: Write failing tests.**
  - **List:** Seed two favorites. The list shows them newest first, with the count `2`, serif text and `MARCUS AURELIUS · C. 180`-style attribution, followed by the hint `Swipe left to remove.`.
  - **Swipe to remove:** Use `pointerDown` at x=300,y=100, `pointerMove` to x=180,y=105, then `pointerUp`. `Remove` becomes visible. Clicking it removes the card, and the count becomes `1`.
  - **Review Focus 5:** A vertical drag from y=100 to y=200 with dx=-10 doesn't show `Remove`.
  - **Empty state:** Shows `Nothing here yet` and `Quotes you star will rest here.`, with the count `0`.
  - **Details:** Clicking a card opens `#/favorites/<id>`. The page shows the quote, `Marcus Aurelius, c. 180` and `SAVED 14.12.2026`. It has **no** `Add to favorites`, `Remove from favorites` or `Remove` button.
  - **Back navigation:** The `Favorites` back link returns to the list, and the `Today` back link on the list returns to `#/`.
  - **Missing quote:** Opening `#/favorites/missing-001` redirects to `#/favorites`.
- [ ] **Step 2: Confirm the tests fail.**
- [ ] **Step 3: Implement the screens.**
  - **Pointer handling:** Use pointer events with `touch-action: pan-y` on each item, so vertical scrolling stays native.
  - **Motion:** Animate the shift with a transition, unless `prefers-reduced-motion` is enabled.
- [ ] **Step 4: Confirm the tests pass.**
- [ ] **Step 5: Check visually.** In Chrome device mode, compare the list, empty state and details with the mockup. Try swipe-to-remove with Chrome touch emulation, and take screenshots.
- [ ] **Step 6: Review checkpoint, then commit after approval.**

---

### Task 10: PWA, offline support, icons and iOS metadata

**Files:**
- **Create:** `public/icon.svg`, plus PNGs generated from it into `public/`.
- **Modify:**
  - `vite.config.ts`
  - `index.html`
  - `src/main.tsx`
  - `tsconfig.json`, to add `"vite-plugin-pwa/client"` to `types`.
  - `package.json`

**Interfaces:**
- **Produces:**
  - A production build that contains `sw.js` and `manifest.webmanifest`.
  - Automatic service-worker registration.

- [ ] **Step 1: Install the PWA packages.** Run `npm i -D vite-plugin-pwa@^2 @vite-pwa/assets-generator@^2`.
- [ ] **Step 2: Create the icon SVG.** Write `public/icon.svg`, a 512 × 512 square with a `#14181D` background and the Cascade mark centered at about 60% of the size. Use stroke `#C9C3B6`. Use a 2.5% stroke width relative to the canvas.
- [ ] **Step 3: Add and run the icon-generation script.** Add `"generate-pwa-assets": "pwa-assets-generator --preset minimal-2023 public/icon.svg"`. Run it. Expected outputs include `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/maskable-icon-512x512.png`, `public/apple-touch-icon-180x180.png` and `public/favicon.ico`.
- [ ] **Step 4: Configure the PWA plugin.** In `vite.config.ts`, add `VitePWA` with these settings:
  - **Plugin:** `registerType: 'autoUpdate'`.
  - **Workbox:** `{ globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'] }`.
  - **Manifest:**
    - `name`: `Daily Quote`
    - `short_name`: `Quote`
    - `display`: `standalone`
    - `start_url`: `.`
    - `scope`: `.`
    - `background_color` and `theme_color`: `#14181D`
    - `icons`: the generated 192, 512 and maskable icons.
- [ ] **Step 5: Add iOS metadata.** In `index.html`, add:
  - Viewport content: `width=device-width, initial-scale=1, viewport-fit=cover`
  - `<meta name="theme-color" content="#14181D">`
  - `<meta name="apple-mobile-web-app-capable" content="yes">`
  - `<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`
  - `<meta name="apple-mobile-web-app-title" content="Quote">`
  - `<link rel="apple-touch-icon" href="apple-touch-icon-180x180.png">`
  - `<link rel="icon" href="favicon.ico">`
- [ ] **Step 6: Register the service worker.** In `src/main.tsx`, import `registerSW` from `virtual:pwa-register` and call `registerSW({ immediate: true })`.
- [ ] **Step 7: Verify the build.** Run `npm run check`, then `BASE_PATH=/daily-quote/ npm run build`. Expected:
  - The `dist/` folder contains `sw.js` and `manifest.webmanifest`.
  - The manifest contains `"display":"standalone"` and `"theme_color":"#14181D"`.
  - `dist/index.html` references `/daily-quote/` asset paths.
  - `grep -rE "fetch\(|XMLHttpRequest" dist/assets` finds no app-level network calls apart from Workbox.
- [ ] **Step 8: Check offline behavior in Chrome.**
  1. Run `npm run build && npm run preview`.
  2. Open the app in Chrome and confirm that DevTools → Application → Service Workers shows the worker as activated.
  3. Turn on Network → Offline and reload. The app still shows today's quote.
  4. Mark the quote as read, rebuild and reload. The state is kept.

  Take screenshots for the checkpoint.
- [ ] **Step 9: Review checkpoint, then commit after approval.**

---

### Task 11: CI workflow and publishing checklist

**Files:**
- **Create:** `.github/workflows/deploy.yml`, `docs/publishing.md`

- [ ] **Step 1: Write `.github/workflows/deploy.yml`.**
  - **Workflow:**
    - Trigger: `on: push` to `branches: [main]` and `workflow_dispatch`.
    - Permissions: `contents: read`, `pages: write`, `id-token: write`.
    - Concurrency: group `pages`, `cancel-in-progress: false`.
  - **Job `build`:**
    - Runs on `ubuntu-latest`.
    - Uses `actions/checkout@v7`.
    - Uses `actions/setup-node@v7` with `node-version-file: .nvmrc` and `cache: npm`.
    - Runs `npm ci`, `npm run lint`, `npm run typecheck` and `npm test`.
    - Runs `npm run build` with `BASE_PATH: /${{ github.event.repository.name }}/`.
    - Uses `actions/configure-pages@v6` and `actions/upload-pages-artifact@v5` with `path: dist`.
  - **Job `deploy`:**
    - Requires `build`.
    - Environment: `github-pages`, with URL `${{ steps.deployment.outputs.page_url }}`.
    - Uses `actions/deploy-pages@v5` with `id: deployment`.
- [ ] **Step 2: Validate the workflow.** Run `npx --yes @action-validator/cli .github/workflows/deploy.yml`. Expected: no errors.
- [ ] **Step 3: Write `docs/publishing.md`.** Write a numbered checklist for Guilherme:
  1. Create a **public** GitHub repository from the existing local repository, for example with `gh repo create daily-quote --public --source . --push`. Make sure the default branch is `main`.
  2. In repository Settings → Pages, set **Source: GitHub Actions**.
  3. Wait for the workflow to finish and open `https://<user>.github.io/<repo>/` in Safari on the iPhone.
  4. Choose Share → **Add to Home Screen** and open it from the icon.
  5. **Post-publish checks** for Definition of Done items 5 and 6:
     - Use airplane mode and confirm the quote still loads.
     - Mark the quote as read, push a trivial change, wait for the deployment, reopen the app twice and confirm the state is kept.
     - Confirm the quote changes after local midnight.
  6. Note that **Safari tab data is separate from Home Screen app data**.
- [ ] **Step 4: Review checkpoint, then commit after approval.**

---

### Task 12: Full quote collection (365 quotes)

**Files:**
- **Modify:**
  - `src/data/quotes.json`
  - `tests/data/quotes.test.ts`

- [ ] **Step 1: Add failing data tests.** In `tests/data/quotes.test.ts`, add:
  - `parseQuotes(quotesJson, { minCount: 365 })` doesn't throw.
  - No duplicate text appears when texts are compared case-insensitively and trimmed.
  - The 10 seed IDs from Task 3 still exist with unchanged text.
- [ ] **Step 2: Confirm the tests fail.** Run `npm test -- tests/data`. Expected: they fail because the file has 10 entries, not 365.
- [ ] **Step 3: Draft the collection.** Write at least 365 English quotes in batches of about 60, running the data tests after each batch.
  - **Themes:** Mix Stoicism, classic philosophy, literature, and religious or spiritual wisdom from several traditions.
  - **Accuracy:** Include only well-attested attributions. Leave out a quote if its attribution is uncertain, and leave out famous misattributions.
  - **Fields:**
    - Set `year` to the approximate year of the work, with negative years for BC.
    - Use `null` for an unknown author or year.
    - Use kebab-case tags.
  - **IDs:** Use `<author-slug>-<NNN>`, numbering each author sequentially.
  - **Balance:** Use no more than about 20 quotes from any one author, so the collection stays varied.
- [ ] **Step 4: Confirm the tests pass.** Run `npm run check`. Expected: all checks pass.
- [ ] **Step 5: Review checkpoint, then commit after approval.** Show the theme and author breakdown, using a tag count and author count. Name any entries that deserve a second look. Guilherme's detailed review of the quotes doesn't block the MVP.

---

## Spec Coverage

| Spec section | Task |
|---|---|
| §4.1 local day | 2, 5 |
| §4.2 selection, persistence, stale picks and no back-to-back repeat | 4, 5 |
| §4.3 and §4.4 Read before and acknowledgement rules | 4, 5, 8 |
| §4.5 favorites, list, swipe and read-only details | 6, 9 |
| §4.6 day rollover | 8 |
| §5 quote collection, format, display and validation | 2, 3, 12 |
| §6 records, Dexie schema and durability | 7 |
| §7 layers, use cases and tests | 1, 5–9 |
| §8 tech stack | 1 |
| §9 PWA, deployment, Git workflow and checklist | Global Constraints, 10, 11 |
| §10 Ink tokens, screens and Cascade icon | 8, 9, 10 |
| §11 Definition of Done items 1–4, 7 and 8 | 5–12 |
| §11 Definition of Done items 5 and 6 | After publishing, using `docs/publishing.md` |

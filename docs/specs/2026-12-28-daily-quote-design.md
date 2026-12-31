# Daily Quote — Design Spec

- **Date:** 2026-12-28
- **Status:** Approved by Guilherme on 2026-12-28
- **Visual reference:** [`2026-12-28-daily-quote-mockup.html`](./2026-12-28-daily-quote-mockup.html) (open in Chrome)

## 1. Intent

Guilherme loves quotes and wants a calm daily ritual on his iPhone. He opens an app, reads one quote chosen for today, marks it as read and keeps the ones that resonate.

The app has a second purpose. It is his first frontend and PWA project. He is an experienced Java/backend developer, so the project should let him spend most of his effort on what he enjoys: a well-modelled, well-tested domain and service layer with clean persistence. The UI should stay thin. The app should also be small enough to finish, so it becomes a stepping stone toward a larger idea he has, a workout timer.

### Who builds it

- **The implementing agent writes all of the code**, test-first, one layer at a time.
- **Guilherme stays involved in decisions and reviews the implementation:**
  - The plan is split into **small tasks with review checkpoints**. At each checkpoint, the agent stops and presents the changes and key implementation details for review before continuing.
  - Any choice not settled in this spec that affects behavior, data, architecture or appearance is **brought to Guilherme** rather than decided silently. Purely mechanical choices are reported in the review.

### Why a PWA

The app needs no native-only capabilities. A PWA avoids Apple's 7-day re-signing for free developer accounts, costs nothing to host and works offline once installed on the Home Screen.

## 2. Goals, non-goals, anti-goals

### Goals (MVP)

1. Show **one quote per calendar day**. It stays the same all day and changes the next day.
2. **Mark today's quote as read** (acknowledge it).
3. **Favorite or unfavorite** a quote, and browse favorites in a dedicated list.
4. Work **fully offline**, with all user data stored **only on the iPhone**.
5. Install it on the iPhone **Home Screen** as a standalone app.
6. Use a **layered architecture** with a pure TypeScript domain and application layer that is thoroughly unit-tested.

### Non-goals (explicitly out of the MVP)

- Notifications, including the 10 AM reminder. Planned next step: Web Push sent by a small scheduled serverless function.
- Reading streaks and reading-history screens.
- Adding or editing quotes inside the app.
- Sync across devices, accounts, backups and export/import. Persisting state elsewhere will be considered later.
- A light theme. The MVP ships Ink, which is dark only.
- Native iOS or App Store distribution.
- A backend server or hosted database.

### Anti-goals (failures even if the app "works")

- **Today's quote changes during the day**, for example after reopening or reloading the app, or after an update is deployed.
- **User data is lost when a new version is deployed.**
- **The app needs a network connection** to show today's quote after it has been installed.
- **The UI becomes busy or loud**, for example with extra accents, decorative chrome or competing actions. The quote is the focus.

## 3. Approaches considered

| Approach | Trade-off | Decision |
|---|---|---|
| **React + Vite** (with plain-TypeScript domain and services) | Light framework, so most effort goes into the domain. Layering must be enforced by convention and lint rules. | ✅ **Chosen** |
| Angular | Its DI and services are closest to Spring, with built-in PWA support. It adds boilerplate and framework surface for three screens. | Rejected |
| Ionic React | Ready-made iOS components. The custom Ink design makes most of them unnecessary, so it would be an extra dependency for little benefit. | Rejected |
| Native Swift / SwiftUI | Best platform integration. It requires weekly re-signing without a paid Apple account, which is the problem we're avoiding. | Rejected |

Because the domain and application layers are framework-free, the UI could later be swapped, for example for Angular, without rewriting the business logic.

## 4. Functional behavior

### 4.1 What a "day" is

- A day is a **local calendar date** in the iPhone's time zone. A new day starts at **local midnight**.
- Dates are represented as ISO strings `YYYY-MM-DD` derived from the **local** date, never from UTC.

### 4.2 Choosing today's quote

When the Today screen needs the quote for a date `D`:

1. If a **daily pick** already exists for `D`, return its quote. The pick is never recomputed.
2. Otherwise, build the **candidate pool**: all quotes that have **never been acknowledged**.
3. If the pool is empty because every quote has been acknowledged at least once, use **all quotes except the previous calendar day's pick** as the pool. This prevents the same quote from appearing two days in a row. If there was no pick yesterday, or the catalog has only one quote, use all quotes.
4. Choose **uniformly at random** from the pool, **persist** the pick `{ date: D, quoteId }` and return it.

Rules and edge cases:

- A quote that was picked on a day but **never acknowledged** stays in the pool and may be picked again later.
- If a stored pick refers to a quote ID that **no longer exists** in the quote file, treat it as missing and pick again (step 2). Overwrite the stale pick.
- The pick is persisted **the first time the quote is shown**, not when it is acknowledged.
- The clock and random source are **injected**, so selection is deterministic in tests.

### 4.3 "Read before" indicator

- When today's quote has **at least one acknowledgement on an earlier date**, Today shows `READ BEFORE · dd.mm.yyyy` using the **most recent** earlier acknowledgement date.
- This normally happens only after the pool has been exhausted.
- The indicator is based on **acknowledgements**, not on previous picks. A quote that was shown but never marked as read is not "read before".

### 4.4 Acknowledging, or "Mark as read"

- Today shows a round button labelled **Mark as read**. Tapping it records an acknowledgement `{ quoteId, date: D, acknowledgedAt }`.
- The button then shows the **filled** state, labelled **Read today**.
- **Read status is permanent.** Read status cannot be undone.
- The action is **idempotent per day**. Acknowledging again on the same date does nothing.
- A quote acknowledged on different days through repeats has **multiple acknowledgements**, one per date. "Read before" (§4.3) uses the **most recent acknowledgement before today**.

### 4.5 Favorites

- Today shows a **small star** below the author. Tapping it toggles the favorite state of today's quote: an outlined star means not favorite, and a filled sage star means favorite.
- The Today **header icon** is the **Cascade** stacked-stars icon. It opens the **Favorites list**.
- **Favorites list:**
  - Ordered by **favorited time, newest first**.
  - Header: back button `‹ Today`, centered title `Favorites` and the **favorites count** on the right.
  - Each item is a card with the quote text and `AUTHOR · YEAR`.
  - **Swipe left** on a card to reveal a **Remove** action. Tapping Remove removes the favorite. A short hint, `Swipe left to remove.`, appears below the list.
  - Tapping a card opens **Favorite details**.
  - Empty state: Cascade icon, `Nothing here yet` and `Quotes you star will rest here.`
- **Favorite details** is **read-only**. It shows the back button `‹ Favorites`, the quote, the author and year, and `SAVED dd.mm.yyyy`. It has **no remove button and no star**.
- Removing a favorite from either Today or the list removes only the favorite record. Picks and acknowledgements are unaffected.
- Favoriting the same quote again creates a new `favoritedAt` time, which affects its position in the list.
- Favorites whose quote ID no longer exists in the quote file are **hidden** from the list, but their records are not deleted.

### 4.6 Day rollover while the app is open

If the app stays open across midnight, or is reopened from the app switcher on a new day, Today must show the new day's quote. Re-evaluate the current date when the app **becomes visible** (`visibilitychange`) and at the **next local midnight** while visible.

## 5. Quote collection

### 5.1 Content

- **365 quotes**, all in **English**. Translated quotes may be included, but only the English text is stored. The original language is not recorded.
- **Themes:** Stoicism, classic philosophy, literature, and religious or spiritual wisdom from **a mix of traditions**, not tied to one religion.
- **Accuracy:** Include only quotes with a well-attested attribution. Exclude well-known misattributions. If the author is genuinely unknown, for example a proverb, use `author: null`.
- **Who writes the quotes:** The implementing agent drafts the full file as a **separate task** in the plan. Any attribution the drafter is unsure about is excluded rather than included, and the drafter keeps adding well-attested quotes until the file reaches 365.
- **Development data:** Development and tests use a **small seed file**, for example 10 quotes, so code work isn't blocked by writing quotes. The **at least 365 entries** check applies to the final shipped file.
- **Review:** Guilherme reviews the drafted file in his own time. His review **does not block** the MVP. Corrections are later edits to `quotes.json`. Stable IDs keep user data safe.

### 5.2 Format: `src/data/quotes.json`

```json
[
  {
    "id": "seneca-001",
    "text": "We suffer more often in imagination than in reality.",
    "author": "Seneca",
    "year": 65,
    "tags": ["stoicism", "fear"]
  },
  {
    "id": "unknown-001",
    "text": "Fall seven times, stand up eight.",
    "author": null,
    "year": null,
    "tags": ["proverb", "resilience"]
  }
]
```

| Field | Type | Rules |
|---|---|---|
| `id` | string | **Required, unique and permanent.** Format: `<author-slug>-<NNN>`, or `unknown-<NNN>`. It must never change or be reused, because all user data refers to it. |
| `text` | string | Required and non-empty. English. |
| `author` | string or `null` | `null` when unknown. |
| `year` | integer or `null` | Approximate year of the work or saying. **Negative numbers are BC**. `null` when unknown. |
| `tags` | string[] | Lowercase, kebab-case and possibly empty. |

### 5.3 Display rules

| Data | Display |
|---|---|
| `author: null` | `Unknown` |
| `year: null` | `Year unknown` |
| `year < 0` | `c. <abs> BC`, for example `c. 400 BC` |
| `0 ≤ year < 1500` | `c. <year>`, for example `c. 65` |
| `year ≥ 1500` | `<year>`, for example `1866` |

- Today and Favorite details use `<Author>, <year>`, for example `Seneca, c. 65` or `Unknown, Year unknown`.
- **Why 1500:** Very old dates are usually estimates, while modern publication dates are usually exact. The 1500 cutoff is a deliberate, simple heuristic, roughly when dated printed works became common. Guilherme accepted that it will sometimes be wrong. Do not add an `approximate` field.
- Favorites cards use uppercase monospace: `SENECA · C. 65`.
- **Tags are stored but not displayed** in the MVP.

### 5.4 Validation

The build or test suite must fail if `quotes.json` has duplicate IDs, missing required fields, an invalid ID format or wrong field types. The MVP must contain at least 365 entries.

## 6. Data model and persistence

### 6.1 Separation

- **Quotes** are **read-only reference data**. They are bundled with the app and are never written to storage.
- **User activity** is stored on the device and refers to quotes **by ID only**.

Updating, fixing or adding quotes can therefore never corrupt or lose user activity.

### 6.2 Stored records (IndexedDB, through Dexie.js)

Database name: `daily-quote`.

| Store | Record | Key or indexes |
|---|---|---|
| `dailyPicks` | `{ date: 'YYYY-MM-DD', quoteId, pickedAt }` | Primary key `date` |
| `acknowledgements` | `{ id, quoteId, date: 'YYYY-MM-DD', acknowledgedAt }` | Auto-increment `id`; indexes `quoteId`, `date`; unique compound index `[quoteId+date]` |
| `favorites` | `{ quoteId, favoritedAt }` | Primary key `quoteId`; index `favoritedAt` |

Timestamps are epoch milliseconds or ISO instants, at the builder's choice, but they must be consistent across all stores.

### 6.3 Durability

- Call `navigator.storage.persist()` on start-up as a best-effort request to protect data from eviction.
- Schema changes must use **Dexie versioned migrations**. A deployed update must never clear existing data.
- **iOS caveat:** A Home Screen web app has **separate storage** from the same site opened in Safari. Data created in a Safari tab does not appear in the installed app. This is expected; the installed app is the primary context.

## 7. Architecture

### 7.1 Layers

```text
src/
├── domain/          Pure TypeScript. Quote, DailyPick, Acknowledgement, Favorite,
│                    selection rules, date logic, display formatting.
│                    No React, Dexie, browser APIs, Date.now() or Math.random().
├── application/     Use cases and ports.
│                    Ports: QuoteCatalog, DailyPickRepository, AcknowledgementRepository,
│                    FavoriteRepository, Clock, RandomSource.
├── infrastructure/  Adapters: Dexie repositories, JSON quote catalog, system clock,
│                    Math.random source.
├── ui/              React components, screens and hooks. Calls application use cases only.
├── data/quotes.json
└── main.tsx         Composition root, where all dependencies are connected.
```

**Dependency rule:** `domain` depends on nothing. `application` depends only on `domain`. `infrastructure` and `ui` depend on `application` and `domain`. `ui` never imports `infrastructure` directly; it receives dependencies from the composition root. This rule must be **enforced automatically**, for example with ESLint `no-restricted-imports` or dependency-cruiser in CI.

### 7.2 Use cases

| Use case | Behavior |
|---|---|
| `GetTodayQuote(now)` | Implements §4.2 and §4.3. Returns `{ quote, date, isReadToday, isFavorite, previouslyReadOn: date or null }`. |
| `AcknowledgeToday(now)` | Implements §4.4. Idempotent. |
| `ToggleFavorite(quoteId, now)` | Adds or removes the favorite. Returns the new state. |
| `RemoveFavorite(quoteId)` | Used by swipe-to-remove. |
| `ListFavorites()` | Returns favorites newest first, hiding unknown IDs, with the quote and `favoritedAt`. |
| `GetFavorite(quoteId)` | Returns details, or "not found" if the quote is not a favorite or no longer exists. |

### 7.3 Testing strategy

- **Domain and application:** Vitest unit tests using **in-memory repositories**, a **fixed clock** and a **seeded or fake random source**. This is the main test suite. Cover selection, pool exhaustion, stale IDs, rollover, idempotency, "read before" and all display rules.
- **Infrastructure:** Test Dexie repositories against `fake-indexeddb`.
- **Quote data:** Use a validation test for §5.4.
- **UI:** Use a small set of React Testing Library tests for Today states and the favorites flow.
- **Device check:** Test manually on an iPhone 16e from the deployed Home Screen app, including offline mode, day rollover and data surviving an update.

## 8. Tech stack

| Area | Choice |
|---|---|
| Runtime | **Node 24 LTS** (`.nvmrc` committed) and npm |
| Language | TypeScript, `strict` |
| UI | React and Vite |
| Navigation | React Router with **hash routing**, so GitHub Pages never returns 404 on reload or deep links. Routes: `/`, `/favorites`, `/favorites/:quoteId`. |
| Styling | Plain CSS with CSS custom properties for design tokens. No Tailwind or component library is needed for three custom screens. |
| Persistence | Dexie.js; `dexie-react-hooks` is optional |
| PWA | `vite-plugin-pwa` (Workbox) |
| Testing | Vitest, React Testing Library and `fake-indexeddb` |
| Linting | ESLint and Prettier, with layer-boundary enforcement |

Fonts are **system fonts only**, with no web-font downloads:

- **Serif:** `ui-serif`, which is New York on iOS, with Georgia as the fallback.
- **Sans:** `system-ui`.
- **Mono:** `ui-monospace`, which is SF Mono on iOS.

## 9. PWA and deployment

- **Manifest:**
  - `name`: "Daily Quote"
  - `short_name`: "Quote"
  - `display`: `standalone`
  - `background_color` and `theme_color`: `#14181D`
  - Icons: 192, 512 and a 180 px `apple-touch-icon`. The app icon uses the Cascade mark on `#14181D`. (Changed 2026-12-31: the app icon now uses the opening quotation mark. See `2026-12-31-app-icon-design.md`.)
- **iOS meta:** `viewport-fit=cover`, `apple-mobile-web-app-capable` and `apple-mobile-web-app-status-bar-style: black-translucent`. Respect `env(safe-area-inset-*)`. (Changed 2026-12-31: no `black-translucent`. On iOS 26 and later it makes the system blur the top of an installed app over the header. The app starts below the status bar, and every screen is a fixed, opaque frame, so iOS paints the status bar in `#14181D`. The page doesn't stretch when dragged: `overscroll-behavior: none`.)
- **Offline:** Precache the full app shell. `quotes.json` is **imported into the bundle**, so it is precached automatically. The app makes **no runtime network requests**.
- **Updates:** The service worker updates automatically, and the new version takes effect on the next launch. Because user data lives in IndexedDB, updates never touch it.
- **Hosting:** GitHub Pages from a **public** GitHub repository, deployed by GitHub Actions on push to `main` after lint, tests and build pass. The Vite `base` path must be **configurable** to match the repository name.
- **Repository:** Guilherme creates the local Git repository before implementation starts. The implementing agent commits once per approved task. It never creates a remote, pushes or rewrites history.
- **Plan scope:** The plan ends with a project that builds, tests and runs locally. It must also include a **ready-to-use GitHub Actions workflow file** and a **short written checklist** for Guilherme. The checklist covers creating the public GitHub repository, pushing, confirming that `base` matches the repository name, enabling Pages and installing the app on the iPhone.
- **Deferred checks:** Definition-of-done items 5 and 6 need a real deployment. They are checked **after Guilherme publishes the app**, not within the plan.

## 10. Visual design: Ink

See the mockup file for the exact screens. Phone frames are 390 × 844, the iPhone 16e size.

### 10.1 Tokens

| Token | Value | Use |
|---|---|---|
| `--bg` | `#14181D` | App background |
| `--surface` | `#1B2128` | Favorites cards |
| `--text` | `#E7E3DA` | Quote and title text |
| `--muted` | `#8A929B` | Attribution, labels and dates |
| `--faint` | `#6E767F` | Hints and saved date |
| `--line` | `#4A525B` | Rule, ring border and empty icon |
| `--accent` | `#9DB4A0` | Sage: read state, active star and "read before" |
| `--quote-mark` | `#6F8A75` | Large opening quotation mark |
| `--danger` | `#A8665A` | Muted terracotta swipe Remove background |
| `--icon` | `#C9C3B6` | Header icons and back button |

### 10.2 Screens

**Today**

- **Header:**
  - Left: date in monospace `dd.mm.yyyy`.
  - Right: Cascade icon, which opens Favorites.
- **Quote block:**
  - Left-aligned and vertically centered.
  - Large serif `“` in `--quote-mark`.
  - Serif quote at about 31 px with 1.34 line height.
  - Short 28 px horizontal rule.
  - Attribution: `Author, c. year`.
  - Small star toggle.
- **"Read before":** When applicable, `READ BEFORE · dd.mm.yyyy` appears in monospace sage above the quotation mark.
- **Bottom center:**
  - A 64 px round button with a check.
  - Unread: outlined button with the label `Mark as read`.
  - Read: sage-filled button with a dark check and the label `Read today`.

**Favorites**

- **Header:** `‹ Today`, centered `Favorites` and the monospace count.
- **List:** Cards with a serif quote and monospace uppercase attribution.
- **Interactions:**
  - Swipe left reveals the terracotta `Remove`.
  - A hint appears below the list.
- **Empty state:** As described in §4.5.

**Favorite details**

- **Header:** `‹ Favorites`.
- **Content:** The same quote block as Today, without the star.
- **Saved date:** `SAVED dd.mm.yyyy`.
- **Actions:** No other actions.

### 10.3 Cascade icon

The icon contains three outlined five-point stars stepping diagonally from top-left to bottom-right. They have opacity 0.3, 0.6 and 1, with the front star at the bottom-right. Each star has the background color as its fill, so overlapping outlines stay clean. The single outlined star remains the favorite toggle, so the two icons are clearly distinct.

### 10.4 General

- Dark only, mobile-first and centered on desktop.
- Touch targets are at least 44 × 44 pt.
- Honor `prefers-reduced-motion`.
- Icon buttons have accessible labels.

## 11. Definition of done (MVP)

1. Opening the app on a new local day shows a new, unread quote. Reopening it the same day shows the same quote.
2. Mark as read persists across reloads and app restarts. It cannot be undone, and an acknowledged quote is not picked again until every quote has been read.
3. After every quote is read, picks are random from all quotes, and Today shows "Read before" with the correct date.
4. Favorites can be added and removed from Today, removed with a swipe in the list, and browsed in the list and details screen, with the correct order and count.
5. The installed Home Screen app works in airplane mode.
6. Deploying a new version keeps all picks, acknowledgements and favorites.
7. `quotes.json` contains at least 365 valid English quotes.
8. The test suite, lint (including layer boundaries) and build pass in CI.

## 12. Decisions made during design (confirmed by Guilherme)

- "Read before" shows the most recent earlier acknowledgement date, not the first date or a read count.
- Missing author or year is stored as `null` and displayed as `Unknown` or `Year unknown`.
- Years before 1500 are displayed as approximate (`c.`), negative years are displayed as BC, and tags are stored but not shown.
- Favorite cards use the serif quote font, not Ink's original sans-serif.
- Favorite details shows the saved date.
- Hash-based URLs are used for GitHub Pages compatibility.
- The MVP is dark only.
- The app uses plain CSS rather than Tailwind or a component library.
- Day rollover is re-checked on visibility change and at midnight.
- Quotes removed from the file are hidden or re-picked, but user records are never deleted.
- After every quote has been read, the app never picks yesterday's quote again today.
- The agent drafts the 365 quotes as a separate task. Development starts with a small seed file, and Guilherme's review doesn't block the MVP.
- Guilherme creates the Git repository. The agent commits after each approved task and never pushes. The plan stops before GitHub publishing. It provides a CI workflow and a publishing checklist, and on-device checks happen after Guilherme publishes the app.

## 13. Left to the builder

- Swipe implementation, either custom pointer events or a small library, and the exact animation.
- Exact Vite, ESLint and Prettier configuration and the choice of boundary-enforcement tool.
- Timestamp representation, provided it is consistent.
- Exact icon artwork for the PWA icons, based on Cascade. (Superseded 2026-12-31 by `2026-12-31-app-icon-design.md`.)
- Wording of accessible labels.

# Daily Quote — Design

Daily Quote is an offline web app for one person on their own iPhone. It shows one quote a day, lets you mark it as read and keeps the ones you favorite. This document describes how the app behaves and is built. It is the source of truth for both.

- **Screens:** [`mockup.html`](./mockup.html)
- **System diagram:** [`../architecture.puml`](../architecture.puml)
- **Publishing and installing:** [`../publishing.md`](../publishing.md)

## 1. Intent

Guilherme loves quotes and wants a calm daily ritual: open the app, read today's quote, mark it as read and keep the ones that resonate.

It is also his first frontend and PWA project. He is an experienced Java/backend developer, so the work centres on a well-modelled, well-tested domain and application layer with clean persistence, and the UI stays thin.

**Why a PWA:** The app needs no native-only features. A Progressive Web App avoids Apple's 7-day re-signing for free developer accounts, costs nothing to host and works offline once added to the Home Screen.

## 2. Scope

### What it does

1. Shows **one quote per local calendar day**. It stays the same all day and changes the next day.
2. **Marks today's quote as read.**
3. **Favorites** a quote, with a list of favorites and a details screen.
4. Works **fully offline**, with all user data stored **only on the iPhone**.
5. Runs as a standalone app from the iPhone **Home Screen**.

### What it doesn't do

- Notifications. A possible next step is Web Push from a small scheduled serverless function.
- Reading streaks or a reading history.
- Adding or editing quotes in the app.
- Sync, accounts, backups or export.
- A light theme.
- A backend or hosted database.

### What must never happen

- **Today's quote changes during the day**, for example after a reload, a restart or a deployed update.
- **A deployed update loses user data.**
- **The app needs a network connection** after it has been installed.
- **The UI becomes busy or loud.** The quote is the focus.

## 3. Behavior

### 3.1 What a day is

- A day is a **local calendar date** in the iPhone's time zone, written `YYYY-MM-DD`. A new day starts at **local midnight**. Dates are never derived from UTC.
- Dates are displayed as `dd.mm.yyyy`.

### 3.2 Choosing today's quote

For a date `D`:

1. If a **daily pick** exists for `D`, use its quote. A pick is never recomputed.
2. Otherwise, the **pool** is every quote that has **never been marked as read**.
3. If every quote has been read, the pool is **every quote except yesterday's pick**, so the same quote never shows two days in a row. With no pick yesterday, or only one quote, the pool is every quote.
4. Choose **uniformly at random** from the pool and **store** the pick `{ date, quoteId, pickedAt }`.

Rules:

- The pick is stored **the first time the quote is shown**, not when it is marked as read.
- A quote that was shown but never marked as read stays in the pool.
- **Concurrent first loads** (for example React StrictMode) store one pick, and both return the same quote.
- If the stored pick refers to a quote that **no longer exists**, a new quote is picked and replaces it. The replacement is atomic, so concurrent loads still agree.
- The clock and the random source are **injected**, so selection is deterministic in tests.

### 3.3 "Read before"

When today's quote was marked as read on an **earlier date**, Today shows `READ BEFORE · dd.mm.yyyy` with the **most recent** earlier date. This normally happens only after every quote has been read. A quote that was only shown, never marked as read, doesn't count.

### 3.4 Mark as read

- The round button **Mark as read** stores an acknowledgement `{ quoteId, date, acknowledgedAt }`. The button then shows the filled **Read today** state.
- Read status is **permanent**; it can't be undone.
- It is **idempotent per day**: a second tap, or a double tap, stores nothing more.
- The button sends the **date shown on screen**. If local midnight has passed since, nothing is stored and Today shows the new day's quote instead.
- A quote read on different days has one acknowledgement per day.

### 3.5 Favorites

- **Today:** once today's quote is **marked as read today**, a small star appears below the attribution and toggles it as a favorite (outlined = not a favorite, filled sage = favorite). Before that the star is hidden but keeps its space, so nothing moves when it appears. It fades in right after **Mark as read**, and is simply there when Today is opened later. A quote only "read before" on an earlier date doesn't count. The **Cascade** icon in the header opens the Favorites list.
- **Favorites list:**
  - Newest favorite first. Favoriting a quote again moves it to the top.
  - Header: `‹ Today`, the title `Favorites` and the count.
  - Each card shows the quote and `AUTHOR · YEAR`.
  - **Swipe left** on a card to reveal **Remove**. Vertical scrolling never reveals it. A hint, `Swipe left to remove.`, appears below the list.
  - Tapping a card opens **Favorite details**.
  - Empty state: the Cascade icon, `Nothing here yet` and `Quotes you star will rest here.`
- **Favorite details** is read-only: `‹ Favorites`, the quote, the attribution and `SAVED dd.mm.yyyy`. It has no star and no remove button.
- Removing a favorite removes only the favorite record.
- Favorites whose quote no longer exists are **hidden**, but their records are kept.

### 3.6 Staying current

If the app stays open across midnight, or is brought back from the app switcher on a new day, Today shows the new day's quote. The date is re-checked when the app **becomes visible** and at the **next local midnight**.

### 3.7 When storage fails

If today's quote can't be loaded, Today shows only this, styled as a quote: `Great things in life are worth waiting for. Today’s quote is clearly one of them.`

## 4. Quotes

### 4.1 Content

- At least **365 quotes**, in **English**. Translations are allowed; only the English text is stored.
- **Themes:** Stoicism, classic philosophy, literature, and religious or spiritual wisdom from a mix of traditions.
- **Accuracy:** only well-attested attributions. Known misattributions are left out. A genuinely unknown author is `null`.
- **Balance:** no more than about 20 quotes from one author.
- Quotes are bundled with the app and are **read-only**.

### 4.2 Format: `src/data/quotes.json`

```json
{
  "id": "seneca-001",
  "text": "We suffer more often in imagination than in reality.",
  "author": "Seneca",
  "year": 65,
  "tags": ["stoicism", "fear"]
}
```

| Field    | Type              | Rules                                                                                                                              |
| -------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `id`     | string            | **Required, unique and permanent:** `<author-slug>-<NNN>`, or `unknown-<NNN>`. Never change or reuse one; user data refers to it. |
| `text`   | string            | Required, non-empty.                                                                                                               |
| `author` | string or `null`  | `null` when unknown.                                                                                                               |
| `year`   | integer or `null` | Approximate year of the work or saying. **Negative is BC.** `null` when unknown.                                                   |
| `tags`   | string[]          | Lowercase kebab-case. The first tag is the tradition, for example `stoicism`. Stored, not displayed.                              |

### 4.3 Display

| Data             | Display                   |
| ---------------- | ------------------------- |
| `author: null`   | `Unknown`                 |
| `year: null`     | `Year unknown`            |
| `year < 0`       | `c. 400 BC`               |
| `0 ≤ year < 1500` | `c. 65`                  |
| `year ≥ 1500`    | `1866`                    |

- Today and Favorite details: `Seneca, c. 65`.
- Favorites cards: uppercase, `SENECA · C. 65`.
- **Why 1500:** older dates are usually estimates and modern ones are usually exact. It's a deliberate, simple rule that will sometimes be wrong.

### 4.4 Validation

`parseQuotes` checks every entry when the app starts, and the tests fail on a duplicate or badly formatted ID, a missing or wrongly typed field, duplicate text (ignoring case and surrounding spaces), fewer than 365 quotes, or a change to the 10 original seed quotes.

## 5. Data on the device

### 5.1 Separation

Quotes are reference data bundled with the app. User activity is stored on the device and refers to quotes **by ID only**, so editing or adding quotes can never corrupt user data.

### 5.2 Stores (IndexedDB through Dexie, database `daily-quote`)

| Store              | Record                                           | Keys and indexes                                                           |
| ------------------ | ------------------------------------------------ | -------------------------------------------------------------------------- |
| `dailyPicks`       | `{ date, quoteId, pickedAt }`                    | Key `date`                                                                 |
| `acknowledgements` | `{ id, quoteId, date, acknowledgedAt }`          | Auto-increment `id`; indexes `quoteId`, `date`; unique `[quoteId+date]` |
| `favorites`        | `{ quoteId, favoritedAt }`                       | Key `quoteId`; index `favoritedAt`                                         |

Timestamps are epoch milliseconds.

### 5.3 Durability

- On start-up the app asks for persistent storage (`navigator.storage.persist()`), as a best effort against eviction.
- Schema changes use **Dexie versioned migrations**. A released version is never edited.
- **iOS:** the Home Screen app has **separate storage** from the same site in a Safari tab. **Deleting the app from the Home Screen can delete its data.**

## 6. Architecture

### 6.1 Layers

| Folder                | Contains                                                                                        | May depend on           |
| --------------------- | ----------------------------------------------------------------------------------------------- | ----------------------- |
| `src/domain/`         | Pure rules and types: quotes and validation, records, local dates, selection, display formatting | Nothing                 |
| `src/application/`    | Use cases and the ports they need                                                               | `domain`                |
| `src/infrastructure/` | Adapters: Dexie repositories, the bundled quote catalog, system clock and random source        | `application`, `domain` |
| `src/ui/`             | React screens, components and hooks                                                             | `application`, `domain` |
| `src/main.tsx`        | Composition root: creates the adapters and connects everything                                  | Everything              |

- **ESLint enforces** these boundaries (`no-restricted-imports`). `domain` and `application` never call `Date.now()`, `new Date()` or `Math.random()`; they use the injected `Clock` and `RandomSource`.
- **Ports:** `QuoteCatalog`, `DailyPickRepository`, `AcknowledgementRepository`, `FavoriteRepository`, `Clock`, `RandomSource`.
- **`AppServices`** is what the UI calls. `main.tsx` builds it with the real adapters and passes it to React.

### 6.2 Use cases (`AppServices`)

| Method                        | Does                                                                     |
| ----------------------------- | ------------------------------------------------------------------------ |
| `getTodayQuote()`             | §3.2 and §3.3. Returns the quote, date, read and favorite state, and "read before". |
| `acknowledgeToday(shownDate)` | §3.4.                                                                    |
| `toggleTodayFavorite(shownDate)` | §3.5. Adds or removes today's quote as a favorite once it is read today. Like §3.4, stores nothing if the shown date is over. |
| `removeFavorite(id)`          | Used by swipe to remove.                                                 |
| `listFavorites()`             | Newest first, hiding unknown quotes.                                     |
| `getFavorite(id)`             | The favorite with its quote, or `null`.                                  |
| `msUntilNextDay()`            | Time until local midnight, for §3.6.                                     |

### 6.3 Tests

- **Domain and application** (the main suite): Vitest with in-memory repositories, a fixed clock and a fake random source.
- **Repositories:** one shared contract suite runs against both the in-memory and the Dexie repositories (`fake-indexeddb`).
- **Quote data:** the checks in §4.4.
- **UI:** React Testing Library for Today and the favorites flow, plus checks on the iOS app-shell settings (§7.3).
- Tests run in the `Pacific/Auckland` time zone, so any accidental UTC date logic fails.

## 7. PWA and iPhone

### 7.1 Tech stack

| Area     | Choice                                                         |
| -------- | -------------------------------------------------------------- |
| Runtime  | Node 24 LTS (`.nvmrc`), npm                                    |
| Language | TypeScript `~6.0`, `strict` and `noUncheckedIndexedAccess`     |
| UI       | React 19, Vite 8, React Router 8 with **hash routing**         |
| Storage  | Dexie 4 (IndexedDB)                                            |
| PWA      | `vite-plugin-pwa` (Workbox)                                    |
| Tests    | Vitest, React Testing Library, `fake-indexeddb`                |
| Quality  | ESLint (with layer boundaries) and Prettier                    |
| Styling  | Plain CSS with custom properties                               |

Routes: `#/`, `#/favorites`, `#/favorites/:quoteId`. Hash routing means GitHub Pages never returns 404 on a reload.

Fonts are **system fonts only**: `ui-serif` (New York on iOS), `system-ui` and `ui-monospace` (SF Mono).

### 7.2 Offline and updates

- The service worker precaches the whole app, including `quotes.json`, which is part of the bundle. The app makes **no network requests** at runtime.
- Updates install in the background and take effect on the **next launch**; the open page is never reloaded. User data lives in IndexedDB, so updates never touch it.

### 7.3 Home Screen app

- **Manifest:** name `Daily Quote`, short name `Quote`, `display: standalone`, background and theme colour `#14181D`, icons at 192 and 512 px plus a maskable 512 px icon. `index.html` adds a 180 px Apple touch icon and a favicon.
- **No `black-translucent` status bar.** On iOS 26 and later it makes iOS blur the top of an installed app over the header. Without it, the app starts below the status bar.
- **Every screen is a fixed, opaque frame** (`position: fixed; inset: 0` with the `--bg` background). iOS then paints the status bar in `#14181D` instead of blurring.
- **The page never stretches** when dragged (`overscroll-behavior: none`). Long quotes scroll inside the quote area.
- Safe-area insets are respected on every side.
- iOS reads the icon and the status-bar setting **only when the app is added** to the Home Screen.

### 7.4 App icon

A 512 × 512 square in `#14181D` with an opening quotation mark in `--quote-mark` (`#6F8A75`). The mark is drawn as two identical commas, a round ball with a tail curving up to the right, as SVG shapes rather than a font character. It is centred, about 51% of the width, and inside the central 80% circle, so masked crops keep it whole. `public/icon.svg` is the source; `npm run generate-pwa-assets` creates every PNG size from it.

### 7.5 Hosting and deployment

GitHub Pages, from the public repository `gibs-11/daily-quote`. The GitHub Actions workflow runs **only when started by hand**: it runs lint, type-check and tests, builds with the base path `/daily-quote/` and deploys. Only `main` is deployed. See [`publishing.md`](../publishing.md).

## 8. Visual design: Ink

Dark only, mobile-first (the iPhone 16e, 390 × 844), and a centred column up to 430 px wide on larger screens. See [`mockup.html`](./mockup.html).

### 8.1 Tokens

| Token          | Value     | Use                                         |
| -------------- | --------- | ------------------------------------------- |
| `--bg`         | `#14181D` | Background, status bar and app icon         |
| `--surface`    | `#1B2128` | Favorites cards                             |
| `--text`       | `#E7E3DA` | Quote and title text                        |
| `--muted`      | `#8A929B` | Attribution, labels and dates               |
| `--faint`      | `#6E767F` | Hints and the saved date                    |
| `--line`       | `#4A525B` | Rule, ring border and empty-state icon      |
| `--accent`     | `#9DB4A0` | Sage: read state, active star, read before  |
| `--quote-mark` | `#6F8A75` | Large opening quotation mark and app icon   |
| `--danger`     | `#A8665A` | Terracotta swipe Remove background          |
| `--icon`       | `#C9C3B6` | Header icons and back buttons               |

### 8.2 Screens

**Today**

- **Header:** the date in monospace on the left; the Cascade icon (opens Favorites) on the right.
- **Quote:** left-aligned and vertically centred. `READ BEFORE · dd.mm.yyyy` in monospace sage when it applies, a large serif `“`, the serif quote (about 31 px, line height 1.34), a short 28 px rule, the attribution and the small star.
- **Bottom centre:** a 64 px round button with a check. Unread: outlined, `Mark as read`. Read: filled sage with a dark check, `Read today`.

**Favorites:** `‹ Today`, the centred title and the monospace count; cards with a serif quote and monospace uppercase attribution; swipe left for the terracotta `Remove`; the hint below the list; the empty state from §3.5.

**Favorite details:** `‹ Favorites`, the same quote layout as Today without the star, and `SAVED dd.mm.yyyy`.

### 8.3 Icons in the app

- **Cascade** (opens Favorites): three outlined five-point stars stepping diagonally from top-left to bottom-right, at opacity 0.3, 0.6 and 1, with the front star at the bottom right. Each star is filled with the background colour, so overlapping outlines stay clean.
- **Star** (favorite toggle): a single outlined star, filled sage when active, so it is clearly different from Cascade.

### 8.4 General

- Touch targets are at least 44 × 44 pt.
- `prefers-reduced-motion` is honoured.
- Icon buttons have accessible labels: `Favorites`, `Add to favorites` / `Remove from favorites` (with `aria-pressed`), `Mark as read` / `Read today`, `Today`, `Favorites`, `Remove`.

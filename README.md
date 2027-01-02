# Daily Quote

A small offline Progressive Web App for iPhone that shows one quote a day. You can mark it as
read and keep the ones that resonate. All activity stays on the device.

> **Status:** MVP complete and live at <https://gibs-11.github.io/daily-quote/>.

## Requirements

- Node 24 LTS (see `.nvmrc`) and npm

## Getting started

```sh
npm ci
npm run dev
```

## Scripts

| Command              | What it does                                       |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Start the development server                       |
| `npm test`           | Run the tests once, in the `Pacific/Auckland` zone |
| `npm run test:watch` | Run the tests on every change                      |
| `npm run lint`       | Lint, including the layer boundaries               |
| `npm run typecheck`  | Type-check without emitting files                  |
| `npm run build`      | Type-check and build into `dist/`                  |
| `npm run preview`    | Serve the built app                                |
| `npm run format`     | Format with Prettier                               |
| `npm run check`      | Lint, typecheck, test and build                    |

`npm run generate-pwa-assets` remakes the app icons in `public/` after a change to `public/icon.svg`.

## Architecture

| Folder                | Contains                                  | May depend on           |
| --------------------- | ----------------------------------------- | ----------------------- |
| `src/domain/`         | Pure TypeScript rules and types           | Nothing                 |
| `src/application/`    | Use cases and ports                       | `domain`                |
| `src/infrastructure/` | Storage, quote file, clock and randomness | `application`, `domain` |
| `src/ui/`             | React screens and components              | `application`, `domain` |
| `src/main.tsx`        | Composition root that connects it all     | Everything              |

ESLint enforces these boundaries.

## Documents

- [Design spec](docs/specs/design.md)
- [Mockup](docs/specs/mockup.html): the screens
- [System diagram](docs/architecture.puml): PlantUML
- [Publishing](docs/publishing.md): deploying to GitHub Pages and installing on the iPhone
- [Glossary](CONTEXT.md): the domain language
- [Decisions](docs/adr/): architecture decision records

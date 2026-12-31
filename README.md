# Palaestra

A web application that guides home workouts. It runs entirely in the browser, with no back end and no external requests.

The first version is in development. The plan is in [docs/roadmap.md](docs/roadmap.md), the vision in [docs/vision.md](docs/vision.md).

## Run it locally

You need Node.js 24.15 or newer in the 24 line, or 26 and newer.

```bash
npm ci
npm run dev
```

The address is printed in the terminal, by default `http://localhost:5173`.

## Checks

| Command | What it does |
|---|---|
| `npm run check` | Everything below except the end-to-end tests |
| `npm run format:check` | Checks formatting; `npx prettier --write .` fixes it |
| `npm run lint` | Checks the code rules |
| `npm run typecheck` | Checks types |
| `npm run test` | Unit and component tests |
| `npm run build` | Builds the application into `dist/` |
| `npm run e2e` | Builds the application and tests it in Chromium and WebKit, on a phone and a desktop width |

The end-to-end tests need their browsers once, and again after an update of Playwright:

```bash
npx playwright install chromium webkit
```

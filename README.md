# Palaestra

A web application that guides home workouts. It runs entirely in the browser, with no back end and no external requests.

After the first visit it also works without a connection, and it can be installed on a phone or a computer.

It offers 14 exercises in three groups, leads through the chosen ones stage by stage, and speaks Polish and English. The plan is in [docs/roadmap.md](docs/roadmap.md), the vision in [docs/vision.md](docs/vision.md).

## Run it locally

You need Node.js 24.15 or newer in the 24 line, or 26 and newer.

```bash
npm ci
npm run dev
```

The address is printed in the terminal, by default `http://localhost:5173/Palaestra/`.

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

## Publishing

Every pull request runs all checks. Every change of `master` runs them again and, only when they pass, publishes the application to GitHub Pages.

This needs one setting, made once in the GitHub repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**. On GitHub's free plan the repository also has to be public.

### Removing a faulty offline version

Browsers keep the application's files in a service worker, so a faulty one could go on serving an old version. To remove it from every device, add `selfDestroying: true` to the options of `VitePWA` in `vite.config.ts` and release that. On the next visit the browser removes the service worker and the stored files, and loads the application from the network. All open windows are reloaded at once, so a running session is interrupted and then offered as an unfinished workout. The history of workouts, the settings and the selection stay. Remove the option in a later release to bring offline use back.

## License

[MIT](LICENSE)

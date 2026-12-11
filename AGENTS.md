# Repository Guidelines

## Structure

The app is a dependency-free static web UI. `index.html` is the entry point, `src/app.js` handles browser interaction, and `src/core.js` contains portable lifecycle and export logic. `scripts/serve.js` serves the app locally; `scripts/check-evidence-pack.js` checks the project record. Tests live in `test/`, and planning/evidence documents live in `docs/`.

## Commands

- `npm start` serves the app on `127.0.0.1:8080`; set `PORT` to choose another port.
- `npm test` runs Node's built-in test runner.
- `npm run check:evidence` verifies that all eight stage headings are present.

No install step or third-party dependencies are required. Keep it that way unless a concrete need justifies a dependency.

## Code conventions

Use semicolons, single quotes in JavaScript, and four spaces in Markdown examples only; JavaScript uses two spaces. Keep domain logic in `src/core.js` so it can run in both the browser and Node tests. Use descriptive camelCase names. Escape user-entered values before inserting them into HTML.

## Tests and review

Add `node:test` cases for date boundaries, progress calculations, and generated exports. Run `npm test` and `npm run check:evidence` before shipping. Review keyboard access, small-screen layout, local-storage failure handling, and import/export behavior.

## Privacy and release

Keep email addresses, credentials, and private challenge notes out of committed files. StageMate keeps project records in browser local storage and exports only when the user requests it. GitHub Pages deployment is driven by `.github/workflows/deploy-pages.yml`.

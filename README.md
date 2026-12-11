# StageMate

StageMate is a small, local-first planner for taking a solo project through the eight stages of a one-month build challenge. It turns a workshop date into a target date, tracks stage progress, records the model/reasoning effort and evidence used at each stage, and exports a Markdown evidence pack and a calendar reminder.

## Run locally

Requires Node.js 18 or newer. No third-party packages are used.

```sh
npm start
```

Open `http://127.0.0.1:8080`. To use another port, run `PORT=8081 npm start`.

## Checks

```sh
npm test
npm run check:evidence
```

The app stores project data in this browser's local storage. Use **Export backup** before changing devices. Import accepts a StageMate JSON backup. Email addresses are not requested or embedded in the public project.

## Publish

The static UI is the repository root and can be hosted with GitHub Pages. The `Deploy Pages` workflow publishes the site on pushes to `main` after Pages is configured to use GitHub Actions. The quality workflow runs the tests and evidence-pack check on pushes, pull requests, and a weekly schedule.

## Project boundaries

StageMate does not submit forms, send email, upload project notes, or connect to an account. Calendar reminders are downloaded as an `.ics` file for the user to add to their calendar.

## Evidence

See [`docs/evidence-pack.md`](docs/evidence-pack.md) for the eight-stage record and [`docs/plan.md`](docs/plan.md) for the project plan.

# Codex Evidence Pack — StageMate

Project title: **StageMate — One-month build planner**  
Workshop date: **2026-12-11**  
Project window target: **2027-01-11**

This pack records work performed in this Codex session. Model: **GPT-6 via Codex**. The session did not expose a reasoning-effort setting, so no effort level is claimed. StageMate itself allows the builder to record the actual model, effort, notes, and evidence for each stage.

## Understand

Identified the practical problem: challenge participants can lose track of deadlines, lifecycle progress, evidence links, and which model/effort they used. The app is designed for solo builders who need a simple private planning surface.

## Plan

Selected a no-dependency, local-first web app. Planned eight lifecycle cards, a one-month date calculation, local persistence, a Markdown evidence-pack export, JSON backup/restore, and an `.ics` deadline reminder.

## Build

Implemented the responsive browser UI, shared core helpers, simple local server, JSON backup/restore, and calendar/evidence exports. No user email, API key, or remote service is stored by the app.

## Test

Nine Node tests pass. Cases cover the eight stages, month-end/leap-year deadline clamping, malformed dates, word counting, stage progress, evidence output and unsafe URL rejection, calendar escaping, and UTC day differences. The evidence completeness check also passes.

## Review

Reviewed the browser code for escaped user content, guarded import shape, local-storage failure messaging, disabled reminders without a valid date, and a server path traversal check. In the local browser, verified the title/date update, the calculated 2027-01-11 target, and reset behavior.

## Document

Added setup/use instructions, repository guidelines, project plan, and this evidence pack. The evidence-pack check ensures the eight stage headings remain present.

## Ship

Published the project to the public GitHub repository and configured GitHub Pages to deploy through the repository's Actions workflow. The first deployment attempts are being checked before treating the live URL as ready for submission.

## Automate

Added GitHub Actions quality checks for push, pull request, and weekly runs. StageMate also exports an `.ics` calendar deadline with a one-week alert.

## Evidence links

- Repository: https://github.com/iamsoankit/stagemate-challenge-planner
- Live project: https://iamsoankit.github.io/stagemate-challenge-planner/ (deployment pending verification)
- Automated checks: https://github.com/iamsoankit/stagemate-challenge-planner/actions

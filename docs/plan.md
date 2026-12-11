# Project Plan

## Understand

Workshop submissions scatter dates, evidence links, model notes, and lifecycle work across forms and files. The problem is remembering both the next step and the proof needed to explain the work.

## Plan

Build a dependency-free browser app with eight explicit stages, local persistence, a calendar reminder export, and a Markdown evidence-pack export. Keep account data private and support JSON backup/restore. Success means a new participant can create a plan in minutes, see a one-month target, and export a complete stage outline.

## Build

1. Implement testable lifecycle/date/export helpers.
2. Build an accessible responsive UI around those helpers.
3. Add a local Node server with no external dependencies.

## Test

Use Node's built-in test runner for date clamping, invalid dates, progress, word count, evidence pack, calendar output, and UTC day counts. Run the evidence completeness check in CI.

## Review

Check keyboard navigation, responsive layout, local-storage errors, HTML escaping, and import file validation. Keep user data local by default.

## Document

Maintain README setup instructions, this plan, repository guidance, and a dated Codex evidence pack.

## Ship

Publish the root static app through GitHub Pages and provide the repository and evidence-pack links in the challenge form.

## Automate

Run quality checks on push, pull request, and weekly schedule. Let participants export an `.ics` deadline reminder with a one-week alert.

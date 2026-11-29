# Repository Guidelines

## Project Structure & Module Organization

ShopLedger is a Node.js/Express point-of-sale, inventory, Khata ledger, and GST invoicing app. `server.js` mounts the API routers in `routes/` and serves the browser UI from `public/`. Business logic is in `lib/` (orders, inventory, pricing, tax, ledger, invoices, and reports); `config.js` contains shop and application settings. `data/db.json` is the file-backed store. `docs/` contains repository documentation. There is no test directory or test suite currently configured.

## Build, Test, and Development Commands

- `npm start` runs `node server.js` and serves the app on port 3000, or the port set by `PORT`.
- `npm test` currently exits with “Error: no test specified”; no automated tests are configured.
- There is no build or lint command in `package.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: two-space indentation, single quotes, semicolons, and `var` declarations. Use lowercase, descriptive filenames (for example, `inventory.js`) and group route handlers in the matching `routes/` module. Keep HTTP handling in routes and reusable business rules in `lib/`. No formatter or linter is configured; match surrounding code and keep changes focused.

## Testing Guidelines

There is no testing framework, test naming pattern, or coverage requirement in the repository. For behavior changes, manually exercise the affected API and UI paths and inspect resulting records. If adding automated tests, document the framework and command and keep tests separate from application modules.

## Commit & Pull Request Guidelines

Recent commits use short, descriptive, lowercase summaries (for example, `customer khata credit ledger and order cancellation`). Follow that style. Pull requests should explain the behavior change, list relevant routes or modules, include verification steps and outcomes, and add screenshots for visible UI changes. Call out data-format or migration effects.

## Security & Data Handling

Do not commit credentials or real customer data. `config.js` contains an admin key and `data/db.json` contains business records; treat both as sensitive. Changes to persistence should account for the fact that the app rewrites the JSON file directly.

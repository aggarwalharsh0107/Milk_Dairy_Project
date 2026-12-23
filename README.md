# DairyFlow · Phase 1

Responsive React frontend for a single dairy business. All records, balances and bills are fictional previews. Changes live in browser memory and reset on refresh. The demo role selector changes the preview screen and provides no authentication.

## Run locally

Install a current Node.js release supported by Vite 8, then open a terminal in this folder.

~~~sh
npm install
npm run dev
~~~

Open the local URL printed by Vite. Use the **Demo role** selector to switch dashboards and the language buttons to change the display language. Supplier previews start in Hindi. Speech playback depends on browser and installed voices.

## Checks

~~~sh
npm test
npm run build
npm run preview
~~~

The test command runs the Node.js tests for demo data and formatting. The preview command serves the built frontend locally.

## Structure

- `src/components/layout` contains the sidebar and header.
- `src/components/common` contains shared cards, tables, dialogs and form fields.
- `src/components/dashboard` contains dashboard artwork.
- `src/pages/owner` contains the owner dashboard and management, ledger and billing previews.
- `src/pages/roles` contains supplier, customer and delivery staff dashboards.
- `src/context` and `src/data` contain session-only demo state and sample records.
- `src/translations` contains the Hindi dictionary.
- `src/styles` contains Tailwind setup and responsive styling.
- `src/main.jsx` defines the routes.
- `tests` contains the data tests.

## Phase 2

Backend services, PostgreSQL and Prisma persistence, authenticated role permissions, and real billing and payments remain unimplemented. Financial figures and calculations are illustrative and need business validation before use.

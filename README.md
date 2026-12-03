# Meridian Commerce — Sales Dashboard

Responsive React dashboard for sales summary metrics and transaction logs.

## Run locally

Requires Node.js 22 and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create `.env.local` from `.env.example` only when switching fixture profiles.

## Build and preview

```bash
npm run build
npm run preview
```

The production output is written to `dist/`. Deploy the default fixture profile; do not commit `.env.local`, credentials, or `node_modules`.

## API integration and fixture profiles

`src/api.js` requests both endpoints concurrently:

- `GET /api/summary.json`
- `GET /api/transactions.json`

The API helper checks HTTP status, parses JSON, and validates the summary and transaction response shapes. A failed request or malformed response is surfaced in the dashboard with a retry action.

Default profile: `VITE_API_BASE=/api` (36 supplied transactions).

Optional local profiles in `.env.local`:

```env
VITE_API_BASE=/api/empty
```

This serves the zero-metric / zero-row fixtures. To exercise the error state, set:

```env
VITE_API_BASE=/api/error
```

Restart Vite after changing the environment variable.

## Component structure

- `App` (`src/App.jsx`): owns API loading/error state, search text, status filter, sort state, and mobile navigation state. It derives filtered/sorted transaction rows with `useMemo`.
- `Sidebar({ open, onNavigate })`: responsive navigation; closes after a navigation selection.
- `MetricCard({ label, value, hint, icon })`: reusable sales KPI card.
- `TransactionTable({ rows, sort, onSort, loading })`: semantic seven-column table with loading and no-match states.
- `SortButton({ field, sort, onSort, children })`: accessible sort control and `aria-sort` state.
- `fetchDashboardData()` (`src/api.js`): fetches and validates both API responses.

Summary cards always display global fixture metrics and are not recalculated from table filters. Search matches transaction ID and product without case sensitivity. Status filtering can be combined with search. Total and date columns sort in ascending/descending order; Reset clears search/status and restores newest-first date sorting.

## Accessibility and responsive behavior

The UI uses semantic landmarks and table headers, explicit labels, keyboard-operable buttons/selects, visible focus styles, status text labels, contained horizontal table scrolling, and a reduced-motion preference. The sidebar becomes a collapsible mobile navigation. Layout breakpoints support narrow 320px screens, phones, tablets, and desktop widths.

## Validation results

- Fixture audit: 36 transactions, 28 Paid transactions, INR 46,337 total Paid sales, and INR 1,654.89 supplied average paid order.
- Browser interaction tests: search, status filters, combined filters, sorting, and no-match behavior manually checked.
- Empty and error fixture profiles manually checked.
- Responsive layouts manually checked at 320px, 390px, 768px, and 1440px.
- Keyboard navigation and controls manually checked.
- Production build completed successfully using `npm run build`.
- Cross-browser verification, throttled-network loading verification, and live deployment verification remain pending. See `TEST_CASES.csv` for details.

# MedITest Diagnostics Billing

Angular 21 standalone application for test selection and customer billing. The original project remains unchanged.

## Requirements

Node.js 24 and npm. Install dependencies with `npm ci`.

## Run

1. Run `npm run api` in one terminal to start the sample catalog REST service on port 3001.
2. Run `npm start` in another terminal.
3. Open http://127.0.0.1:4200.

The Angular development server proxies `/api` to the sample service. If the service is stopped, times out, returns an error, or returns an invalid or empty catalog, the application uses the bundled constant and displays “Local fallback”. Use Reload to retry. The sample API serves the same initial catalog as the constant.

## REST contract

`GET /api/tests` returns a JSON array, for example

```json
[
  { "id": 1, "name": "CBC", "mrp": 400, "b2b": 280 }
]
```

IDs must be unique positive integers. Names must be nonempty and prices must be finite nonnegative numbers. The client times out after five seconds. Configure the production web server to route `/api/tests` to your real catalog service. Change `CATALOG_URL` in `src/app/catalog.service.ts` if your endpoint differs. The development proxy is not included in the production build.

## Features

Search, pagination, selection, bill editing, discounts, technician margin, patient details, print and text download. Price edits are in memory and reset on reload. Patient details are held in memory and included in explicit bill downloads and printing. Invoice numbers are generated locally for this prototype. A production billing system needs a backend for durable invoices, authoritative pricing and business requirements.

## Verification

`npm test` runs the Node test suite. `npm run build` produces the production application in `dist/meditest-angular/browser`.

## Structure

- `src/app/catalog.constants.ts` contains the original 904-test fallback catalog.
- `src/app/catalog.service.ts` fetches and validates the REST catalog.
- `src/app/billing.ts` contains validation and billing calculations.
- `api.mjs` provides the local demonstration endpoint.



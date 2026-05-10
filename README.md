# Centralized Monitoring Command Center

Angular dashboard for **service reliability**: engineers can see at a glance whether each service is **UP**, **DOWN**, or **WARNING**, with version and last heartbeat, plus a per-service **log stream** on the detail page.

This repository is a **frontend-only** solution: there is no real backend. HTTP calls to `/api/monitoring` are handled by a **mock interceptor** that returns JSON from an in-memory service, so the same UI can later talk to a real API by swapping the mock layer.

---

## Prerequisites

- **Node.js** 18.x or 20.x (LTS recommended; Angular 19 expects a current Node version).
- **npm** (bundled with Node).

Check versions:

```bash
node -v
npm -v
```

---

## Setup guide (step by step)

1. **Clone the repository** (after you publish it to GitHub/GitLab):

   ```bash
   git clone <your-repo-url>
   cd NUXATECH-Test-Case
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:

   ```bash
   npm start
   ```

   This runs `ng serve`. When the compile finishes, open **http://localhost:4200/** in your browser.

4. **Production build (optional check)**:

   ```bash
   npm run build
   ```

   Output is written to `dist/nuxatech-monitoring/`.

5. **Unit tests (optional)**:

   ```bash
   npm test
   ```

---

## Features (mapping to the take-home brief)

| Requirement | Implementation |
|-------------|----------------|
| **Angular 14+** | Angular **19** (standalone components, application builder). |
| **RxJS for data** | No NgRx: `MonitoringStore` uses `BehaviorSubject`, `interval`, `switchMap`, `catchError`, etc. |
| **Service list** | Name, version, status (UP / DOWN / WARNING), last heartbeat on the dashboard grid. |
| **Live updates every 15s** | Polling via `interval(15000).pipe(startWith(0), switchMap(...))`—no manual page refresh. |
| **Detail view** | Route `/services/:id` with a **log stream** of 5–10 timestamped lines. |
| **Mock data source** | `mockApiInterceptor` + `MockMonitoringBackendService` (meets “interceptor or local mock” option). |
| **404 / 500 resilience** | Simulated errors + real 404 for unknown ids; UI shows an error state and **Retry** without crashing. |
| **Responsive UI** | CSS grid / layout that adapts to smaller viewports. |

---

## Why this architecture

- **Feature-based folder** (`src/app/features/monitoring/`): monitoring-specific models, HTTP service, RxJS store, pages, and components live together. Routes **lazy-load** these pages so the initial bundle stays smaller and the feature is easy to find and extend.

- **Mock API via interceptor**: Components and the store still use **`HttpClient`** and normal URLs (`/api/monitoring/...`). That keeps the mental model identical to production (request → response → state). Removing the interceptor and pointing `MonitoringApiService` at a real base URL is a small change.

- **Thin `MonitoringApiService`**: Only typed `get` calls. No random status logic in the UI layer.

- **`MonitoringStore` (single place for polling)**: List polling runs in one subscription so you do not duplicate `interval` across components. Detail polling is tied to the route param stream so it **stops when you navigate away**. **`switchMap`** cancels stale HTTP when the tick or service id changes.

- **Errors as state, not thrown templates**: `catchError` maps `HttpErrorResponse` to a small `ApiErrorView` and emits `of(null)` so observables keep working. Presentational **`app-error-state`** handles copy and retry.

---

## Real-time updates (15 seconds)

- **Dashboard**: `interval(15000).pipe(startWith(0), switchMap(() => getServices()))`—first load immediately, then every 15 seconds.
- **Detail**: `combineLatest` of `paramMap` and `merge(interval(...).pipe(startWith(0)), manualRefresh$)` so the correct service is polled while that route is active.

---

## Error handling & demo URLs

The mock interceptor returns **404** or **500** when the HTTP request includes `_simulate=404` or `_simulate=500`. The app adds those query params when you use the **browser** query flags below.

| Scenario | Example URL |
|----------|-------------|
| List **500** | http://localhost:4200/?simulateListError=500 |
| List **404** | http://localhost:4200/?simulateListError=404 |
| Detail **500** | http://localhost:4200/services/svc-auth?simulateDetailError=500 |
| Detail **404** (forced) | http://localhost:4200/services/svc-auth?simulateDetailError=404 |
| Detail **404** (natural) | http://localhost:4200/services/unknown-service-id |

Clear the `simulate*` query param and use **Retry** (or reload a clean URL) to return to normal behavior.

---

## Evidence for submission (video / screenshots)

For a **short demo video** (e.g. max 2 minutes), suggested flow:

1. **Dashboard**: show columns/fields (name, version, status, heartbeat); mention auto-refresh every 15s (optional: wait one cycle or point at changing data).
2. **Detail**: click a service; show **log stream** with timestamps.
3. **Errors**: open a URL with `simulateListError=500` or `404`, show the error panel and **Retry** recovery.

Screenshots can cover the same three areas if video is not required.

---

## Stack

- Angular **19** (standalone, SCSS)
- **RxJS** only for application state (no NgRx)
- **HttpClient** + functional HTTP interceptor

---

## Project layout

```text
src/app/
  core/
    interceptors/          # mock-api.interceptor.ts
    services/              # MockMonitoringBackendService (in-memory data + drift)
  features/monitoring/
    models/
    services/              # MonitoringApiService
    store/                 # MonitoringStore (RxJS)
    components/
    pages/
  shared/constants/        # API prefix, poll interval
```

---

## License

Private / assessment use unless you add an explicit license for your submission.

# Decision log — Character Catalog (Task 2)

## 2026-12-19 — Router choice

- **Did:** Read `docs/TASK.md`, `docs/README.md`, and `docs/router.md`; worked through the router decision before writing any project code. No implementation yet.
- **Options considered:** React Router (library, not Framework Mode) vs TanStack Router. Criteria: API for nested layouts with `Outlet`, route params and search params, data-loading model, learning/bundle cost, testability, and how the router fits later state/query choices. Reading: `docs/router.md` → Getting Started / API Reference; TanStack Router official docs.
- **Decision & justification:** Chose TanStack Router because I have not worked with it before.
- **Concepts explained:** Contrasted nested-layout, URL-state, data-loading, and testability considerations; no deep dive was requested.
- **TODO:** Next: sketch the route structure and decide the URL schema for pagination, search, and the selected detail; then set up TanStack Router.

## 2026-12-19 — URL schema for pagination, search, and detail

- **Did:** Agreed on the URL shape and navigation behavior before any routing implementation. No code changed.
- **Options considered:** A: page and detail in path params, search in query (`/characters/2/42?search=rick`); B: detail id in path, page and search in query (`/characters/42?search=rick&page=2`). Criteria: shareable/bookmarkable URLs, back/forward behavior, URL/UI consistency, nesting through `Outlet`, closing detail, search resetting page, testability. Reading: `docs/router.md` → URL values and Hooks; TanStack Router Search Params, Path Params, and Route Trees.
- **Decision & justification:** Chose B — `id` as a path param, `page` and `search` as query params; closing detail navigates to `/characters` while keeping the search params, and `/characters` defaults to `?page=1`. The student's reason: `page` and the search query in the URL make the list state available for reloads, shareable links, and browser navigation.
- **Concepts explained:** Query-param order does not matter; TanStack Router path params use `$id` in route paths; search params are validated and typed via `validateSearch`; child routes inherit parent search params. Later verification showed that validated search params are also normalized back into the URL.
- **TODO:** Decide how `/characters` without `?page` is canonicalized to `?page=1`; choose file-based vs code-based routing; choose the data-loading approach.

## 2026-12-19 — File-based routing

- **Did:** Chose the route-definition style before setting up the router. No code changed.
- **Options considered:** File-based routing vs code-based routing. Criteria: route-structure readability and predictability, route/type generation, explicit control in code, expressing `/characters` with `<Outlet />` → `/characters/$id`, testability, familiarity. Reading: TanStack Router File-Based Routing, Code-Based Routing, and Route Trees docs.
- **Decision & justification:** Chose file-based routing because I have prior experience with file-based routing from Next.js (App/Pages Router).
- **Concepts explained:** TanStack Router's file-based routing is conceptually similar to Next.js but not identical: route files export `Route` via `createFileRoute`, file names encode the route tree and `$param` segments, and the route tree is generated for the Vite plugin.
- **TODO:** Set up route files; choose the data-loading approach.

## 2026-12-19 — API choice

- **Did:** Evaluated Spaceflight News API v4 as the data source; checked list, search, pagination, detail, and CORS behavior. No project code changed.
- **Options considered:** Rick and Morty API vs Spaceflight News API v4. Criteria: no API key, paginated list, server-side search, detail endpoint, rate-limit behavior, CORS. Reading: Spaceflight News API v4 docs; the task's allowance for any key-free paginated API.
- **Decision & justification:** Chose Spaceflight News API v4 because the Rick and Morty API returns 429/CORS blocks after 2–3 requests, and the Spaceflight API looked better.
- **Concepts explained:** API contract: `GET /v4/articles/` accepts `limit`, `offset`, and `search`; the response contains `count`, `next`, `previous`, and `results`; article details are at `GET /v4/articles/{id}/`; no API key is required; CORS is enabled (`access-control-allow-origin: *`). A `page` value in the app URL will need to be translated to `limit`/`offset` when calling the API. Server-side search is available via the `search` query parameter.
- **TODO:** Choose the data-loading approach; model the API response and article types.

## 2026-12-19 — Data-loading approach

- **Did:** Compared router loaders, an external data layer (e.g. RTK Query/TanStack Query), and a hybrid; the choice was initially deferred to focus on basic routing, then confirmed as route loaders on 2026-12-22.
- **Options considered:** TanStack Router loaders + built-in router cache; external data layer (RTK Query / TanStack Query); hybrid. Criteria: where loading/error handling lives, caching/deduping, refetching on URL changes (`loaderDeps` vs query args), testability, complexity, stack fit, and learning goals. Reading: TanStack Router Data Loading and External Data Loading guides; RTK Query overview.
- **Decision & justification:** Chose TanStack Router route loaders. The student's reason: loaders fetch data before the route renders and naturally support pending, redirect, and notFound states without `useEffect` or race conditions.
- **Concepts explained:** Router loader lifecycle, `loaderDeps`, pending/error components, router cache, and how an external cache could sit alongside router loading.
- **TODO:** None for data loading — final choice confirmed on 2026-12-22; implemented and covered by the route tests.

## 2026-12-19 — Domain naming correction: articles

- **Did:** Corrected the resource noun for the chosen Spaceflight News API: routes and data models refer to `articles`, not `characters`. No project code changed.
- **Options considered:** Keep the task's generic `characters` naming vs use the API's actual domain noun (`articles`). Criterion: routes and types should match the resource and the API's data model. Reading: Spaceflight News API v4 docs.
- **Decision & justification:** Use `articles` (`/articles`, detail by article id, `Article` and paginated articles response models) because the API returns articles and their fields are not character fields. This supersedes the `characters` route names in the earlier URL-schema and file-based-routing entries; the URL shape (id in path, `page`/`search` in query) is unchanged.
- **Concepts explained:** Route and type names should follow the domain being modeled; article models reflect fields such as `id`, `title`, `image_url`, `summary`, and `news_site`, not character fields.
- **TODO:** Restate the route tree with `/articles`; decide what `/` opens and how the default `?page=1` is canonicalized.

## 2026-12-19 — Root route

- **Did:** Decided the behavior of `/`: it redirects to `/articles`; there is no separate home page. No project code changed.
- **Options considered:** A dedicated home page at `/` vs redirecting from `/` to the article list. Criterion: no separate home content is needed; the app should start at the list, and its URL must include `page`. This followed the earlier URL-schema decision.
- **Decision & justification:** `/` redirects to `/articles`; there is no home page, so redirecting to the list is logical.
- **Concepts explained:** A route can redirect instead of rendering its own page; the final URL should land on the list's canonical URL.
- **TODO:** Ensure the canonical list URL ends with `?page=1` both after the `/` redirect and on a direct visit to `/articles`.

## 2026-12-19 — Root redirect query handling

- **Did:** Clarified that the `/` redirect discards all search params, even valid ones. No project code changed.
- **Options considered:** Forwarding or validating search params on `/` vs discarding them. Criterion: `/` is not the list route and its query params are not meaningful application state; preserving them would be unnecessary complexity.
- **Decision & justification:** `/` redirects to `/articles` and discards all search params, even if they look valid (`/?page=2` → `/articles`), because `/` has no query state of its own and forwarding it is unnecessary.
- **Concepts explained:** Search params only have meaning in the context of a route; a redirect can replace the URL and drop the query string. The page-in-URL requirement applies to the list route.
- **TODO:** Keep the list route canonical: a direct visit to `/articles` without `page` should end at `/articles?page=1`.

## 2026-12-21 — Search-param canonicalization verified

- **Did:** Verified the behavior in the running app: `/articles` → `/articles?page=1`, `/articles?page=abc` → `/articles?page=1`, `/articles?page=2` stays at page 2, and `/` → `/articles?page=1`. No code was changed by the coach.
- **Options considered:** An explicit redirect to enforce `page=1` vs relying on the validated search schema. The running behavior shows that the schema-based normalization already updates the URL in this setup.
- **Decision & justification:** Keep the current schema-based normalization; no extra redirect for `/articles` is needed. The earlier TODO about page canonicalization is resolved.
- **Concepts explained:** In this setup TanStack Router writes the normalized, validated search params back into the URL, so a fallback such as `catch(1)` changes both the rendered state and the address. This corrects the coach's earlier claim that `validateSearch` alone would not affect the address bar.
- **TODO:** Remaining from the prototype review: decide `q` vs `search`, confirm the data-loading approach, handle 404 for missing articles, and finish the pending UI and required controls.

## 2026-12-21 — Search param name: q

- **Did:** Chose `q` as the app URL's search parameter, superseding the earlier `search` wording. The student's prototype already used `q`; no code was changed by the coach.
- **Options considered:** `search` (matched the earlier URL-schema decision and the API's parameter name) vs `q` (a shorter URL key already used by the prototype). Criteria: consistency between the URL, schema, links, and tests, and clarity. Reading: TanStack Router Search Params docs.
- **Decision & justification:** Use `q` in the app URL. The student's reason: the search query is stored in the URL, so it can be restored after a reload or shared by link, and changing the query resets the list to page 1.
- **Concepts explained:** The name of the app's URL search parameter is independent of the API's query-parameter name: `fetchArticles` maps the app's `q` value to the Spaceflight News API's `search` parameter.
- **TODO:** Use `q` consistently in links, validation, and tests; confirm whether route loaders are the final data-loading choice or just a prototype.

## 2026-12-21 — Prototype loaders clarification

- **Did:** Confirmed that the `loader`/`loaderDeps` usage in the routing prototype is experimental, not a final data-loading choice. No code was changed.
- **Options considered:** The data-loading options remain those in the 2026-12-19 data-loading entry: router loaders, an external data layer, or a hybrid.
- **Decision & justification:** At that point the decision was Deferred by student — the loaders in the prototype were only a trial. It was later confirmed as the final choice on 2026-12-22; see the Data-loading approach entry.
- **Concepts explained:** Prototype code does not turn a deferred choice into a commitment; the data-loading decision stays open.
- **TODO:** Resolved on 2026-12-22 — route loaders are the final data-loading choice.

## 2026-12-22 — 404 handling

- **Did:** Removed the `/$` splat route and kept the root `notFoundComponent` (`NotFound`), so unmatched URLs and missing articles use one not-found UI. Verified in a production preview: `/bogus`, `/articles/not-a-number`, and `/articles/999999999` all show the same "Not found" page inside the root layout; the shared navigation still provides the "Articles" link back to the app. No code was changed by the coach.
- **Options considered:** Root `notFoundComponent` only; a splat route plus `notFoundComponent` hybrid; treating a missing article as a load error. Criteria: one source of 404 UI, semantics for unknown paths vs missing resources, preserving the shared layout, and testability. Reading: TanStack Router Not Found Errors guide.
- **Decision & justification:** Use the root `notFoundComponent` only and remove the splat route. The student's reason: a separate Not found state for an unknown path, an invalid id, or a missing article shows a clear message instead of a blank page or a loading error.
- **Concepts explained:** Without a matching route the router raises a not-found error and renders the nearest `notFoundComponent`; a splat route would intercept that path. A `notFound()` thrown from a loader is handled by the same boundary.
- **TODO:** Next: choose the testing strategy and start the unit/RTL and E2E work. Optional cleanup: the unused `isLoading` prop in `Pagination` and the unused `@tanstack/zod-adapter` dependency.

## 2026-12-22 — Testing strategy

- **Did:** Confirmed the testing split after the first test implementation: RTL tests render the real route tree with `createMemoryHistory` and a stubbed `fetch`, while separate RTL component tests cover individual components; Playwright covers the key user journeys against the production build. The unit and E2E suites pass.
- **Options considered:** Real route tree with memory history and `fetch` stubbed via `vi.spyOn`/`vi.stubGlobal`; the same with MSW; isolated component tests with `vi.mock('../api')`. Criteria: how much of the real URL → loader → fetch path RTL should exercise, realism of HTTP errors/delays/`AbortSignal`, setup complexity and speed, and coupling to implementation. Reading: `docs/README.md` → Vitest / RTL, Vitest mocking, React Testing Library, and MSW docs.
- **Decision & justification:** Chose real route loaders with `createMemoryHistory` for integration-level RTL tests, plus isolated RTL tests for individual components. The student's reason: the route-level tests check the app as one system, while the isolated tests cheaply cover components and branches that are hard to reproduce through the router.
- **Concepts explained:** Memory history isolates router state per test; a stubbed `fetch` keeps network behavior deterministic; component-level tests can target branches that are expensive to reach through the full route tree.
- **TODO:** Testing work is implemented; remaining cleanup: wire `src/tests/setup.ts` into `setupFiles`, consider excluding `src/tests/**` from coverage, and consider a test for the detail loading indicator.

## 2026-12-22 — E2E scope and structure

- **Did:** Confirmed the Playwright suite: eight tests in four spec files cover pagination (next/previous, direct page jump), opening and closing a detail from page 2, search (submit, Reset, Enter, no results), and 404 (missing article and unknown path). The suite runs against the production build via `pnpm build && pnpm preview`; the API is mocked with `page.route`, and page objects and fixtures live in `e2e/pages` and `e2e/support`. All eight tests pass.
- **Options considered:** Scope: the four mandatory journeys only vs adding more flows (the suite adds direct page jump and Reset/Enter/no-results cases). Structure: page objects plus fixtures vs inline locators per spec. Network: Playwright `page.route` mock vs the real API. Criteria: required user journeys, reuse and readability of actions and locators, coupling to markup, speed and determinism vs realism, and behavior-focused assertions. Reading: Playwright documentation and best practices.
- **Decision & justification:** Confirmed page objects + fixtures, `page.route` API mocking, and the eight-scenario suite. The student's reason: page objects reuse actions and locators; mocking the API keeps the run fast and deterministic; inline locators would be duplicated across tests, and the real API would depend on the network and its data.
- **Concepts explained:** Playwright fixtures share setup; `page.route` isolates E2E from the external API while tests exercise visible behavior; page objects centralize selectors and actions.
- **TODO:** Consider role/text locators where practical, and optionally assert the "Back to the app" link in the 404 tests.

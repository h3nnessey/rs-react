# Decision log — Mini-shop (Task 3)

## 2026-12-28 — State library: Zustand

- **Did:** Recorded the state-library choice; no app code written yet.
- **Options considered:** Redux Toolkit vs Zustand — weighed structure vs boilerplate, selective subscriptions/partial updates, immutability model, tooling and persistence middleware, store testing and reset. Reading: `docs/state-management.md` → _Theory_ (both paths) and _Questions to weigh_. Reminded that the choice pairs with the Task 4 query library (Redux Toolkit → RTK Query, Zustand → TanStack Query).
- **Decision & justification:** Zustand — student's reason: less boilerplate.
- **Concepts explained:** Pairing of the state library with the Task 4 query library; selective subscriptions as the criterion behind the partial-updates requirement.
- **TODO:** Install and configure Zustand. Next decisions: store shape/slices (products vs cart, cart item shape, derived values, selectors); Context vs store; cart persistence approach; router (light); unit testing strategy; E2E scope, structure and network handling.

## 2026-12-28 — Store shape and derived values

- **Did:** Installed zustand 5.1.1 (`pnpm add zustand`). Recorded the store shape; no store code written yet.
- **Options considered:** What is global: cart only vs cart + products + product request state; cart item shape: `{ id, quantity }` vs a product snapshot; totals/item count stored vs derived. Criteria: server data vs client state, single source of truth, what happens if the product list changes or is not loaded yet, what gets serialized to localStorage, which selectors components need, whether derived values can drift from the cart. Reading: `docs/state-management.md` → Zustand guides; react.dev _Choosing the state structure_.
- **Decision & justification:** Store holds products, cart and product request state; cart as `Record<number, number>` (product id → quantity); totals and item count derived via selectors. Student's reason for the cart shape: `cart[id]` lookup is O(1).
- **Concepts explained:** `localStorage`/JSON turns object keys into strings, so a `Record<number, number>` actually has string keys at runtime; derived values via selectors do not need their own stored copy.
- **TODO:** Define types and the store skeleton; plan components and product fetching; decide the product source (FakeStore API vs local products.json) and the request-state shape.

## 2026-12-28 — Cart persistence approach

- **Did:** Recorded the persistence approach; not implemented yet.
- **Options considered:** Zustand `persist` middleware (with `partialize`) vs a custom hook/store subscription writing to `localStorage`. Criteria: where the sync logic lives, rehydration on load, what exactly gets persisted, testability. Reading: `docs/state-management.md` → Zustand path (persist/testing docs).
- **Decision & justification:** Zustand `persist` + `partialize`, persisting only the cart — student's reason: `persist` is the built-in synchronisation method, and `partialize` drops every store field except the cart.
- **Concepts explained:** `partialize` chooses which part of the state is persisted; remaining fields start from their initial values on reload.
- **TODO:** Wire `persist` around the store after the skeleton exists; write a test proving only the cart is persisted.

## 2026-12-28 — Product source and request state

- **Did:** Recorded the product data source and the request-state shape; no app code yet.
- **Options considered:** FakeStore API vs a local `products.json` (criteria: network dependency, determinism, whether the response can be mocked); request state as `status` + `error` vs a single boolean flag; where loading and error are shown. Reading: `docs/TASK.md` (suggested API) and Playwright _Mock APIs_ for the E2E side.
- **Decision & justification:** FakeStore API — student's reason: the API response can be mocked anyway. Request state is `status` + `error`; both are shown on the products page.
- **Concepts explained:** Mocking the API response makes the tests independent of the real service; `status` describes the phase of the request while `error` carries the message to display.
- **TODO:** Define the `Product` type from the FakeStore response and the store skeleton. Component breakdown deferred by student ("с компонентами походу разберусь") — revisit when building the UI.

## 2026-12-28 — Store skeleton

- **Did:** Student wrote `src/store/useShopStore.ts`: `Product` (id, title, price, image), `Cart`, `RequestStatus`, `ShopState` and the Zustand store with initial values. `tsc --noEmit` and `oxlint` flagged the unused `set`/`get` parameters; fixing them is the next step. Formatting passes.
- **Options considered:** None new — implements the logged store-shape decision.
- **Decision & justification:** Follows the logged choices: Zustand, store holds products/cart/request state, `Record<number, number>` cart, derived values via selectors.
- **Concepts explained:** Curried `create<ShopState>()(...)` — the type parameter is bound first, the state creator comes second (student explained it back as currying + type inference); only the product fields the UI uses are modelled (student: id, title, price, image; the rest can be added later); unused parameters fail strict TypeScript and Oxlint.
- **TODO:** Remove the unused `set`/`get` parameters for now; add cart actions; then fetch action and `persist`.

## 2026-12-28 — Cart actions API

- **Did:** Agreed the cart action surface; actions not implemented yet.
- **Options considered:** Per-operation actions vs step actions (`increment`/`decrement`) vs one combined quantity action. Criteria: the UI controls to drive them (`+`/`−` buttons and a quantity input), behaviour at `0` and when decrementing from `1`, which transitions tests need to cover.
- **Decision & justification:** Per-operation actions: `addToCart(id)`, `removeFromCart(id)`, `setQuantity(id, quantity)`. UI will use `+`/`−` and an input. Quantity `0` and decrementing from `1` remove the item from the cart. Student's take on justification: the names make the behaviour self-explanatory.
- **Concepts explained:** Names state the operation, but edge cases are still a contract: `addToCart` on an id already in the cart, `setQuantity` for an id not in the cart or with a negative/non-integer value, `removeFromCart` for a missing id, and where input validation lives (component vs store).
- **TODO:** State the edge-case semantics; implement actions one at a time starting with `addToCart`; new cart object on every update (`set` returns a fresh `cart`).

## 2026-12-28 — Cart action semantics; addToCart implemented

- **Did:** Student set the edge-case contract: `addToCart(id)` sets the quantity to exactly 1 even for an id already in the cart (increasing is `setQuantity`'s job); `setQuantity(id, quantity)` accepts only non-negative integers, works as an upsert (adds an absent id), and removes the key at 0; negative and fractional values are rejected. The quantity input is postponed — UI uses `+`/`−` only for now. As a small scaffold, the coach removed the unused `get`, added `addToCart: (id: number) => void` to `ShopState`, and implemented it with `set((state) => ({ cart: { ...state.cart, [id]: 1 } }))`. `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** `addToCart` on an existing id — increment vs set to 1; `setQuantity` for a missing id — upsert vs ignore; invalid quantities — reject; controls — `+`/`−` plus input vs buttons only.
- **Decision & justification:** `addToCart` sets exactly 1 — student: increasing is what `setQuantity` is for. `setQuantity` is upsert for integers ≥ 0 and removes at 0; negative/fractional rejected. No input field for now.
- **Concepts explained:** Immutable update via spread creates a new `cart` object so Zustand sees the change; `[id]: 1` uses a computed key; a component subscribing to `cart` gets the new reference, while state fields left untouched keep theirs.
- **TODO:** Decide where invalid-quantity rejection lives (inside the `setQuantity` action vs in the UI); implement `setQuantity` and `removeFromCart`; then derived selectors, `persist`, fetch action.

## 2026-12-28 — Cart quantity actions

- **Did:** Student explained why immutability matters (a new `cart` object is needed so the reference changes and `Object.is` sees the update) and chose to reject invalid quantities at the store level. Coach added `setQuantity(id, quantity)` and `removeFromCart(id)` to the store; `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** Rejecting invalid quantities inside the store action vs in the UI before the call. Criteria: where the contract is enforced, what unit tests of the store can rely on.
- **Decision & justification:** Validation lives in the store action — student's choice. `setQuantity` returns without changing state when `quantity` is not a non-negative integer (`Number.isInteger(quantity) && quantity >= 0`); positive values upsert the key; `0` deletes it. `removeFromCart` removes the key if present and returns the same state otherwise (no-op for a missing id).
- **Concepts explained:** Zustand detects updates by reference (`Object.is`); the guarded action does not call `set` for invalid input; `delete` is done on a copy of the cart, never on the state object; `0` is allowed and removes, non-integer and negative are rejected.
- **TODO:** Derived selectors (item count, total) including the "products not loaded yet" case; fetch action with `status`/`error`; `persist`; then ThemeContext and UI.

## 2026-12-28 — Derived selectors

- **Did:** Coach added two exported pure selectors in `useShopStore.ts`: `selectCartCount` and `selectCartTotal`. `tsc`, `oxlint`, `oxfmt --check` are green; the existing Vitest smoke test passes.
- **Options considered:** Pure exported selector functions used with `useShopStore(selector)` (A) vs custom hooks wrapping `useShopStore` (B) vs inline computation in components (C). Criteria: testability without React, reuse across components, width of the subscription. Student said derived values go through selectors; the pure-function form (A) was taken as the direct reading and can be wrapped in hooks later if needed.
- **Decision & justification:** `selectCartCount` = total number of goods, i.e. the sum of all quantity values in `cart`; `selectCartTotal` = the money sum over all products: `product.price * quantity` for matching ids. While products are loading the products page shows the loading state; a cart id with no matching product contributes nothing to the total (so the total is 0 while `products` is still empty). Student's reason for selectors: derived values are computed rather than stored.
- **Concepts explained:** A selector receives the whole state and returns a derived value; `useShopStore(selectCartCount)` subscribes only to that returned number, which Zustand compares with `Object.is`; summing quantities counts pieces, not distinct lines; total is computed from the product list because the cart only stores id → quantity.
- **TODO:** Confirm count means sum of quantities (not distinct lines); decide where fetch lives and how `fetchProducts` updates `status`/`error`; testing strategy; `persist`; ThemeContext; UI.

## 2026-12-28 — Async fetch action

- **Did:** Student chose option A — the fetch lives in the store as an async action. Coach added `fetchProducts: () => Promise<void>` to `ShopState`: a guard returns while `status === 'loading'`, it sets `status: 'loading'` and clears `error`, awaits `fetch('https://fakestoreapi.com/products')`, throws on `!response.ok`, parses the JSON as `Product[]` and sets `products` + `status: 'success'`; a thrown error ends in `status: 'error'` with `error.message`. `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** Async action inside the store (A) vs component/hook fetching and calling separate setters (B). Criteria: who owns the request state, testability without React, where repeat calls and races are handled.
- **Decision & justification:** Option A — student's choice ("вариант A"); the reason was not given and is still owed.
- **Concepts explained:** An async action sets `loading` synchronously before the first `await`; `response.ok` is false for HTTP errors, while a network failure rejects `fetch` — both end in the `catch`; `get()` reads the current state to avoid a second concurrent request (also the StrictMode double effect); extra JSON fields are simply ignored by the `Product` type.
- **TODO:** Unit tests for fetch success/failure (mock `fetch`); testing strategy decision; `persist`; ThemeContext; UI components; E2E.

## 2026-12-28 — Cart persistence wired

- **Did:** Student chose the localStorage key `h3nnessey-cart`. Coach wrapped the store creator in `persist(..., { name: 'h3nnessey-cart', partialize: (state) => ({ cart: state.cart }) })`. Verified with a throwaway script (mock `window.localStorage`): after `addToCart(7)` and `setQuantity(7, 3)` the stored JSON is `{"state":{"cart":{"7":3}},"version":0}` — only `cart` is persisted; after `setQuantity(7, 0)` the cart is `{}`. `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** Persistence approach decided earlier (`persist` + `partialize`); the storage key name was the student's choice.
- **Decision & justification:** `name: 'h3nnessey-cart'` — student's key. Persisting only the cart follows the earlier `partialize` decision.
- **Concepts explained:** Zustand `persist` defaults to `window.localStorage` wrapped in `createJSONStorage`; the stored value has the shape `{ state, version }`; JSON turns numeric keys into strings; `partialize` strips actions/products/status/error from what is written; on store creation the persisted `cart` is merged back over the initial state.
- **TODO:** Rehydration test (fresh store reads the saved cart), testing strategy decision; ThemeContext and its rationale; UI components; E2E.

## 2026-12-28 — Theme in Context: rationale and implementation

- **Did:** Student's rationale: the theme changes rarely, so it lives in Context; the cart changes often and a Context value change would re-render all consumers, so the cart stays in the store. Theme is read from `localStorage` (default `light`), survives reload, and is applied through a data attribute. Coach added `src/theme/ThemeContext.tsx` — `Theme = 'light' | 'dark'`, `ThemeProvider`, `useTheme` (throws outside the provider), storage key `h3nnessey-theme` — and wrapped `<App />` in `<ThemeProvider>` in `src/main.tsx`. `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** Context vs store for theme and cart — criteria: how often the value changes, how many components read it, whether the tool offers selective subscriptions, how costly a re-render is. Initial theme: always `light` vs `localStorage` vs `prefers-color-scheme`; application: data attribute on `<html>` in `useEffect` vs a class.
- **Decision & justification:** Theme in Context — student's reason: it changes rarely; cart in the store — it changes often and a Context value change would re-render everything. Initial value from `localStorage`, default `light`; reload preserves the theme; apply via a `data-` attribute.
- **Concepts explained:** Context has no selective subscription — every consumer re-renders when the provider value changes; lazy `useState` initializer reads storage once on mount; the effect writes `data-theme` on `<html>` and stores the chosen theme; direct DOM access is limited to that theme attribute inside `useEffect`.
- **TODO:** CSS variables for both themes; the toggle control at the top; theme tests; UI components, router decision, testing strategy, E2E.

## 2026-12-28 — TanStack Router and app shell

- **Did:** Student chose TanStack Router; installed `@tanstack/react-router` 1.172.1. Coach added code-based routes in `src/router.tsx`: root route → `RootLayout`, `/` → `ProductsPage`, `/cart` → `CartPage` (pages are stubs for now). `RootLayout` renders the header (brand and nav `Link`s, `CartSummary` with count/total/`View cart`, `ThemeToggle`) and `<Outlet />`. `src/main.tsx` now renders `<RouterProvider router={router} />` inside `<ThemeProvider>`. Production build, `tsc`, `oxlint`, `oxfmt --check` pass. `src/App.tsx` + its starter test are still present but no longer wired into `main`.
- **Options considered:** React Router vs TanStack Router vs no router — criteria: what "persists across navigation" requires (store and provider must not be remounted), setup cost, prior Routing-task knowledge, fit with the stack; reading `docs/router.md` → Getting Started, Routing, Navigating. Routing itself is not graded. The route-definition style (file-based with plugin vs code-based) was not decided by the student; coach used code-based routes for this scaffold.
- **Decision & justification:** TanStack Router — student's choice; the reason was not given and is still owed.
- **Concepts explained:** The root route renders the layout; child routes render through `<Outlet />`; `RouterProvider` owns the route tree and the header/theme provider stay mounted across transitions, so the cart summary is still there after navigation; code-based routes are explicit `createRoute` calls without a plugin.
- **TODO:** Products page (call `fetchProducts`, show `status`/`error`, `ProductCard`s), cart page (rows, `+`/`−`, remove), CSS variables for both themes; tests; README rationale; deploy.

## 2026-12-28 — Fetch on app mount; products page

- **Did:** Student chose A — fetch in the root layout effect so products load for any entry URL; B was rejected because a reload on `/cart` would show `$0.00` while `products` is empty. Coach added the `useEffect` calling `fetchProducts` in `RootLayout` and implemented `ProductsPage`: reads `products`, `status`, `error`, `fetchProducts`; shows `<output>Loading products…</output>` for `idle`/`loading`, an alert with the message and a `Try again` button for `error`, otherwise a grid of `ProductCard`s. `ProductCard` renders image, title, price and an `Add to cart` button (aria-label `Add <title> to cart`) calling `addToCart(id)`. `tsc`, `oxlint`, `oxfmt --check` are green (the loading element is `<output>` instead of `<p role="status">` because jsx-a11y prefers the semantic tag).
- **Options considered:** `fetchProducts` in the root layout effect (A) vs only in `ProductsPage` (B); criterion — what a user sees after reloading on `/cart`.
- **Decision & justification:** A — student: B does not fit at all, because reloading on `/cart` would leave the cart with no product data and a `$0.00` total.
- **Concepts explained:** The root effect runs once on app mount (and the action inside guards the StrictMode double call via `status === 'loading'`); the action function from the store is stable so `[fetchProducts]` runs the effect once; a retry is just another `fetchProducts()` call; loading and error live in the store, not in local component state.
- **TODO:** Cart page (rows, `+`/`−`, remove via `setQuantity`/`removeFromCart`), styles for both themes, tests, README rationale, deploy.

## 2026-12-28 — Cart page

- **Did:** Student accepted the plan ("Не возражаю"). Coach implemented `CartPage` and `CartItemRow`: loading (`idle`/`loading`) and error states; rows derived by filtering `products` on `cart[id] > 0`; empty-cart message with a link to the catalogue; each row shows image, title, unit price, `−` / quantity / `+`, line subtotal and `Remove`. `−` calls `setQuantity(id, quantity - 1)` (so from 1 it goes to 0 and removes the key), `+` calls `setQuantity(id, quantity + 1)`, `Remove` calls `removeFromCart(id)`. Unknown cart ids are skipped as agreed. `tsc`, `oxlint`, `oxfmt --check` are green.
- **Options considered:** No new decision — the agreed plan was followed. Oxlint drove two refactoring fixes: a `<fieldset aria-label="Quantity for …">` instead of a `div role="group"`, and extracting `CartShell` to stay under `max-lines-per-function` (50).
- **Decision & justification:** Plan accepted by the student; controls and edge behaviour follow the logged cart-action contract.
- **Concepts explained:** Rows are derived from `products` + `cart` (the cart stays the single source of truth for quantity); the row receives `quantity` as a prop and never keeps its own copy; the header `CartSummary` and the row buttons subscribe to the same store and update independently.
- **TODO:** Styles for both themes (CSS variables with `[data-theme]`), unit/component tests, README rationale, E2E, deploy; remove the unused starter `App.tsx`/`App.test.tsx`.

## 2026-12-28 — Theme styles

- **Did:** Coach added `src/styles.css` (imported in `main.tsx`) with CSS custom properties for the light theme on `:root` and dark overrides under `:root[data-theme='dark']`; `color-scheme` follows the theme. Styled the sticky header, product grid/cards, cart-summary pill, cart rows, quantity controls, loading/error states and a small-screen layout tweak. `tsc`, `oxlint`, `oxfmt --check` and `vite build` pass.
- **Options considered:** No new decision — the styles plug into the logged theme mechanism (data attribute on `<html>`); plain CSS only, as the task requires.
- **Decision & justification:** Implements the logged `data-theme` approach: the `useEffect` in `ThemeProvider` toggles one attribute and every CSS variable switches with it.
- **Concepts explained:** CSS custom properties inherit from `<html>`, so one attribute changes all colors; `color-scheme` tells the browser which native controls to draw; the only DOM write stays `document.documentElement.dataset.theme = theme`.
- **TODO:** Unit/component tests, README rationale, E2E, deploy; remove the unused starter `App.tsx`/`App.test.tsx`.

## 2026-12-28 — Testing strategy and unit/component suite

- **Did:** Student chose strategy A (isolated levels) — reason: with isolated tests it is immediately clear where the problem is; agreed to mock `fetch` via `vi.stubGlobal`, reset the store and `localStorage` in `beforeEach`. Coach removed the dead starter `App.tsx`/`App.test.tsx`, exported `routeTree` for tests, added a `window.scrollTo` stub to `vitest.setup.ts` (jsdom lacks it; TanStack Router calls it on navigation) and wrote 10 test files — 51 tests: store actions/selectors/fetch (19), persistence (3), `ThemeContext` (5), `ThemeToggle` (1), `ProductCard` (2), `CartItemRow` (5), `CartSummary` (2), `ProductsPage` (5), `CartPage` (6), app routes with memory history (3). `vitest run --coverage`: 51 passed; statements 100%, branches 97.95%, functions 100%, lines 100% (thresholds 80/50/50/80). `tsc`, `oxlint` (0 warnings), `oxfmt --check` are green.
- **Options considered:** A — isolated store/selector/context/component tests vs B — integration RTL tests through the router and store. Criteria: precision of the failing test, coverage of store + components + theme, isolation between tests, number of mocks. Reading: `docs/README.md` → Vitest / RTL, Zustand Testing guide.
- **Decision & justification:** A — student's reason: isolated tests show exactly where the problem is. Mocks: `fetch` via `vi.stubGlobal` (success `Response`, non-ok, rejection, fallback non-Error message); store reset via `useShopStore.setState`; `localStorage.clear()` between tests. Persistence checked by a fresh dynamic import after `vi.resetModules()`.
- **Concepts explained:** The store is a singleton — `getState()`/`setState()` drive tests without React; selectors are pure functions of state; RTL `render`/`fireEvent` + role queries test user-visible behaviour; `ThemeProvider` tested with a probe component and with the real `ThemeToggle`; TanStack Router tested with `createMemoryHistory`; `vi.fn<typeof fetch>()` keeps the mock typed; V8 coverage thresholds live in `vite.config.ts`.
- **TODO:** E2E scope, structure and network handling decision; Playwright specs in `e2e/`; README rationale (Context vs store); deployment and final checks.

## 2026-12-28 — In-cart controls on product cards (student change)

- **Did:** Student extracted the quantity / line total / Remove controls into `src/components/CartItemControls.tsx`; `CartItemRow` now composes it, and `ProductCard` shows these controls instead of the `Add to cart` button while the product is in the cart (`inCart` from `!!state.cart[product.id]`, `quantity` from `state.cart[product.id] ?? 0`). The subtotal text now reads `$x.xx total`. Coach adapted the affected assertions (`$25.00 total`, `$20.00 total`, `$30.00 total`) and added a `ProductCard` test: add → quantity controls replace the button → `+` → `−` to zero → `Add to cart` returns. Unit suite: 52 tests, statements 100%, branches 98.11%, functions 100%, lines 100%; `tsc`, `oxlint`, `oxfmt` green.
- **Options considered:** No new decision — this is the student's own UI refinement; the earlier cart-action contract still applies.
- **Decision & justification:** Show the quantity controls on the product card once the product is in the cart — student's change (no separate rationale recorded).
- **Concepts explained:** Two primitive selector subscriptions (`inCart`, `quantity`) re-render the card only when that product's cart slice changes; `CartItemControls` is shared by the catalogue card and the cart row, so both use the same actions and accessible names.
- **TODO:** E2E suite and decisions; README rationale; deployment.

## 2026-12-28 — E2E: scope, network, structure; Playwright suite

- **Did:** Student's decisions: automated tests must not touch the real FakeStore API — Playwright intercepts the shop request and returns a prepared product list immediately; locators (buttons, headings, cart rows) are found inline in each scenario by user-visible role and text; only the repeated preparation is shared — the API stub and the test product list — no big page-object class, because there are few scenarios. Coach deleted `e2e/example.spec.ts`, added `e2e/fixtures.ts` (3 test products + `mockProductsApi` using `page.route` + `route.fulfill` with JSON) and `e2e/shop.spec.ts` with the four core journeys: add → summary; quantity `+`/`−` and remove on `/cart`; cart survives navigation and `page.reload()`; theme toggle and reload persistence. The optional API-error scenario was not requested and was left out.
- **Options considered:** `page.route` stub vs the real API — criteria: CI reliability, rate limits, what the spec proves; inline role-based locators vs a page-object/helper — criteria: few scenarios, little repeated interaction; scope: the TASK key journeys plus an optional error scenario.
- **Decision & justification:** Student's reason for stubbing: no real API calls in automated tests; Playwright intercepts the shop request and instantly returns the prepared list. Inline locators; only the API stub and test products are shared; no page-object class because there are few scenarios.
- **Concepts explained:** `page.route` + `route.fulfill` intercept at the browser network layer; Playwright gives each test a fresh browser context (so `localStorage` starts empty), while `page.reload()` stays in the same context and shows the persisted cart/theme; locators use accessible roles and names; the config's `webServer` builds and previews the production app; tests ran headless on Chromium in 4 parallel workers — 4 passed (8.2 s).
- **TODO:** README rationale (Feature 6), deployment link, final full verification (lint, format, build, unit + coverage, E2E).

## 2026-12-28 — README and Context-vs-store rationale

- **Did:** Coach replaced the starter README with the project README: features, stack, scripts, project structure, store shape/actions/selectors/persistence, theme implementation, the Context-vs-store rationale, routing, and the testing summary (52 unit tests, coverage 100 / 98.11 / 100 / 100; 4 Playwright journeys with the stubbed API). The decision log is referenced. `oxfmt` was run on the README; `pnpm format`, `pnpm lint`, `pnpm verify:harness` pass.
- **Options considered:** Feature 6 allows the rationale in `README.md` or `CHANGELOG.md`; it is now in both, written from the student's earlier reasoning.
- **Decision & justification:** Theme in Context — it changes rarely, so re-rendering all consumers on a value change costs little. Cart in the store — it changes often and Context has no selective subscription; Zustand selectors let each component subscribe only to the count, total or quantity it reads.
- **Concepts explained:** Summary of the same rationale as a reviewer-facing text: provider value identity → all consumers re-render; selector-returned primitives are compared with `Object.is`; different components subscribe to different derived values.
- **TODO:** Deployment (GitHub Pages / Netlify / Vercel — student to choose), add the live link, final full checks.

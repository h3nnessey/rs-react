# Mini-shop — RS React Task 3

A small storefront built with **React 19 + TypeScript**: a product catalogue from the FakeStore API, a cart with quantities and totals that survives navigation and reload, and a light/dark theme switch.

## Features

- **Catalogue** — products are fetched at app start (`GET https://fakestoreapi.com/products`) with loading and error states and a `Try again` button.
- **Cart** — add a product from its card; the button turns into quantity controls (`−` / `+` / `Remove`). The `/cart` page lists items with unit price, quantity, line total and its controls.
- **Cart summary** — sticky in the header on every route: item count and total (`price × quantity`).
- **Persistence** — the cart is saved to `localStorage` under `h3nnessey-cart` and rehydrated on reload. Only the cart is persisted.
- **Theme** — light/dark theme implemented with React Context, applied as `data-theme` on `<html>`, stored under `h3nnessey-theme`, default `light`.
- **Routing** — TanStack Router with two routes: `/` (catalogue) and `/cart`.

## Stack

React 19 · TypeScript (strict) · Vite · Zustand 5 · TanStack Router 1 · React Context · plain CSS with custom properties · Vitest + React Testing Library · Playwright.

## Getting started

Requirements: Node.js 24 and pnpm.

```sh
pnpm install
pnpm dev          # Vite dev server
```

Other scripts:

| Command         | What it does                                                          |
| --------------- | --------------------------------------------------------------------- |
| `pnpm build`    | Type-check (`tsc --noEmit`) and build the production bundle to `dist` |
| `pnpm preview`  | Serve the production build                                            |
| `pnpm test`     | Vitest unit/component tests                                           |
| `pnpm coverage` | Vitest with V8 coverage and the thresholds from `vite.config.ts`      |
| `pnpm e2e`      | Playwright E2E — builds and previews the app, runs headless Chromium  |
| `pnpm lint`     | Oxlint                                                                |
| `pnpm format`   | Oxfmt check (`pnpm format:fix` writes)                                |

First E2E run only: `pnpm exec playwright install chromium`.

## Project structure

```text
src/
  store/useShopStore.ts     Zustand store: state, actions, selectors, persist
  theme/ThemeContext.tsx    ThemeProvider + useTheme
  router.tsx                TanStack Router route tree
  components/               RootLayout, CartSummary, ThemeToggle,
                            ProductCard, CartItemRow, CartItemControls
  pages/                    ProductsPage, CartPage
  styles.css                theme variables + layout
  **/*.test.ts(x)           unit / component tests
e2e/
  fixtures.ts               three test products + FakeStore API stub
  shop.spec.ts              four Playwright journeys
```

## State

The store is a single Zustand store (`src/store/useShopStore.ts`):

```ts
interface ShopState {
  products: Product[];
  cart: Record<number, number>; // product id → quantity
  status: 'idle' | 'loading' | 'success' | 'error';
  error: string | null;
  addToCart: (id: number) => void;
  removeFromCart: (id: number) => void;
  setQuantity: (id: number, quantity: number) => void;
  fetchProducts: () => Promise<void>;
}
```

- `cart[id]` is an O(1) lookup, which is why the cart is a record keyed by product id instead of an array of items.
- `addToCart(id)` sets the quantity to exactly `1`; changing the quantity is `setQuantity`'s job.
- `setQuantity(id, quantity)` accepts only non-negative integers: a positive value upserts the key, `0` removes it, negative and fractional values are ignored by the store. `removeFromCart` is a no-op for a missing id.
- `fetchProducts` owns the request: it sets `loading` before awaiting `fetch`, resets `error`, treats non-ok responses and rejections as errors, and ignores a second call while a request is in flight.
- Updates never mutate state: every cart change returns a new `cart` object so Zustand's reference comparison (`Object.is`) sees the change.
- Derived values are **selectors**, not stored fields: `selectCartCount` sums all quantities, `selectCartTotal` sums `price × quantity` over the products that match cart ids. A cart id with no matching product contributes nothing, so the total is `0` while products are still loading.
- Persistence: `persist` with `partialize: (state) => ({ cart: state.cart })` and `name: 'h3nnessey-cart'`. Only `{ cart }` is written; actions, products, status and error are never persisted. Loading the page merges the saved cart back over the initial state.

The theme is separate from the store: `ThemeProvider` reads `localStorage` once through a lazy `useState` initializer (default `light`), an effect writes `document.documentElement.dataset.theme = theme` and saves the value, and `toggleTheme` switches `light ⇄ dark`. `useTheme` throws if used outside the provider.

## Why the theme is in Context and the cart is in the store

The theme changes rarely, so it fits React Context: a single provider wraps the app and every consumer gets the current value without prop drilling. Context has **no selective subscription** — changing the provider's value re-renders every consumer — but for a value that changes only when the user presses one button, that cost is negligible.

The cart is the opposite: it changes on every add, `+`, `−` or remove, and many parts of the UI read different pieces of it. In Context, every such change would re-render every consumer of the value. In Zustand, components subscribe through selectors to only what they need — `CartSummary` reads the count and total, a row reads its own quantity — so an update to one product's quantity does not re-render unrelated cards or the theme toggle. That is why the cart lives in the global store and the theme lives in Context.

## Routing

`src/router.tsx` defines a root route rendering `RootLayout` (header + `<Outlet />`) and two child routes: `/` → `ProductsPage`, `/cart` → `CartPage`. The header — and its `CartSummary` and `ThemeToggle` — stays mounted across transitions. Products are fetched by an effect in `RootLayout`, so a reload straight on `/cart` still gets the product data needed for totals.

## Testing

- **Vitest + React Testing Library** (`pnpm coverage`): 10 files, 52 tests, covering store actions, selectors, fetch success/failure/guard, persistence/rehydration, `ThemeContext`, `ThemeToggle`, `ProductCard`, `CartItemRow`, `CartSummary`, `ProductsPage`, `CartPage` and the routes via `createMemoryHistory`. Coverage: statements 100%, branches 98.11%, functions 100%, lines 100% (thresholds 80 / 50 / 50 / 80). Tests are isolated: `fetch` is replaced with `vi.stubGlobal`, the store is reset with `useShopStore.setState`, `localStorage` is cleared in `beforeEach`; a fresh dynamic import after `vi.resetModules()` checks rehydration.
- **Playwright** (`pnpm e2e`): four user journeys in `e2e/shop.spec.ts` — add to cart and summary update; quantity `+`/`−` and removal on `/cart`; the cart survives navigation, `page.reload()` and another navigation; theme toggle and reload persistence. No real FakeStore API calls are made: `e2e/fixtures.ts` registers `page.route` for the products URL and fulfils it with three fixed products. Locators are inline, role-based (`getByRole('button', { name: … })`, headings, `article` rows). Each test gets a fresh browser context, so `localStorage` starts empty; `page.reload()` stays in the same context and proves persistence. Tests run against the production build served by `vite preview` headlessly on Chromium.

## Decision log

`CHANGELOG.md` records every decision with the alternatives considered and the reasoning — state library, store shape, actions, persistence, theme, routing, testing and E2E structure.

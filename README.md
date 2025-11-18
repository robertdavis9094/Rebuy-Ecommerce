# Rebuy Cart & Merchandising Lab

I built this repo to show how I'd wire a Next.js storefront to a tiny PHP cart API, with enough UX polish and contract clarity to feel like a real product. It's small on purpose so you can scan the code, run it locally, and see how I think about data flow, state, and API hygiene.

## What you'll see at a glance
- Live catalog pages (list + PDP) powered by DummyJSON.
- A global cart drawer that mirrors the API response for every add/update/remove.
- Thin, typed contracts between the Next.js client and the PHP service.
- Loading/skeleton states and accessibility touches that keep the UI feeling alive.

## Tech snapshot
- Frontend: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Redux Toolkit.
- Backend: PHP 8.1, Composer autoloading, file-backed storage, hand-rolled router; CodeIgniter 4 is included as a dependency to satisfy the “bonus” framework ask, though the API remains intentionally minimal.
- Data: DummyJSON for products; local JSON for cart state.

## Repo map
- `frontend/` – the Next.js app (details in `frontend/README.md`).
- `backend/` – the PHP cart API (details in `backend/README.md`).

## What you need installed
- Node.js 18+ (I used 20 locally).
- npm (ships with Node) for the frontend.
- PHP 8.1+ and Composer for the backend.

## Quick start (both apps)
1. Backend: `cd backend && composer install && composer start` (serves `http://localhost:8001`).
2. Frontend: `cd frontend && npm install && npm run dev` (serves `http://localhost:3000`).
3. Visit `http://localhost:3000/products`, add items, and watch the cart stay in sync with the PHP API.

If you tweak ports, set `NEXT_PUBLIC_CART_API_BASE` in `frontend/.env.local` to point at the cart API.

### CodeIgniter note
- CodeIgniter 4 is included in `backend/composer.json` per the bonus requirement. Enable PHP's `ext-intl` (macOS/Homebrew: `brew install php-intl`), run `composer install`, and you can pull in CI classes alongside the existing hand-rolled API.
<<<<<<< HEAD

---

# Frontend (Next.js)

This is the storefront half of the project. I kept it lightweight but intentional: server-rendered catalog pages, a client-side cart drawer that always reflects the API, and just enough state management to make every mutation predictable.

## Page features at a glance
- Product list (`/products`): hero grid with thumbnail, category, title, price/discount, rating, stock badge, quick-look badge, and an inline "Add to cart" with pending/sold-out states.
- Product detail (`/products/[id]`): gallery with selectable thumbnails + fallback, category badge, brand, description, price/discount, stock, quantity stepper, add-to-cart with pending/disabled states, USP block (delivery/returns/warranty), highlights, and a reviews panel (average + latest four reviews, friendly empty state).
- Global cart drawer: toggleable everywhere; shows line items, pricing summary, per-item pending indicators; keyboard and ESC-friendly.

## Stack and tooling
- Next.js 16 (App Router) + React 19 + TypeScript.
- Tailwind CSS 4 for utility-first styling and quick layout tweaks.
- Redux Toolkit for cart state (slice + thunks + selectors).
- Fetch with incremental revalidation for server components; no extra client data layer for catalog reads.

## How it's structured
- `app/` – routes and layouts; `products/` and `products/[id]/` are server components; `providers.tsx` wires Redux.
- `components/` – presentational pieces (`products`), cart UI (`cart`), and small primitives (`ui`).
- `lib/` – typed API wrappers (`cart-api.ts`, `products.ts`) and config.
- `store/` – Redux Toolkit slice, async thunks, and selectors for the cart.
- `types/` – product and cart contracts to keep external vs. internal shapes clear.

## Architectural decisions (how/why)
- Next.js data fetching: List and PDP are server components using `fetch` with revalidate so first paint is fast, SEO works, and the browser avoids client waterfalls. PDP falls back to the list fetch if the direct call fails to keep the page resilient.
- Client-side cart state: Redux Toolkit slice + thunks so mutations are centralized and serializable; every add/update/remove awaits the PHP API before committing state, which keeps the UI in lockstep with server truth.
- Data separation: Product catalog only hits DummyJSON in `lib/products.ts`; cart logic only talks to the PHP API in `lib/cart-api.ts`; shared types live in `src/types` so contracts stay explicit.
- UI composition: Tailwind handles layout/spacing; `ui/` primitives keep buttons/badges/skeletons consistent; cart components stay presentation-first, while store/hooks own side effects.
- Resiliency and UX: Pending metadata (`action` + `productId`) drives inline loaders; baseline cart shape prevents undefined renders; gallery and product data have fallbacks so missing assets don't break the page; drawer stays mounted for instant toggles and ESC support.

## Run it locally
1. Install Node.js 18+ (I use 20) and npm.
2. `cd frontend`
3. Install deps: `npm install`
4. (Optional) point at a different cart API: create `.env.local` with `NEXT_PUBLIC_CART_API_BASE=http://localhost:8001`
5. Start dev server: `npm run dev`
6. Open `http://localhost:3000/products`

Useful scripts:
- `npm run build` – production build
- `npm run start` – serve the production build
- `npm run lint` – lint/TypeScript checks

---

# Backend (PHP Cart API)

This is the tiny cart service the Next.js app talks to. I kept it framework-free: a hand-rolled router, a controller, and a service that writes to a JSON file so you can inspect state between runs.

## What it exposes
- REST-ish endpoints for cart reads and mutations.
- Simple pricing rules (shipping, taxes, small discount after a threshold).
- File-backed storage in `storage/cart.json` so you can reset or peek at the cart anytime.
- CORS headers are open so the frontend can talk to it locally.

## Stack
- PHP 8.1+
- Composer for autoloading
- CodeIgniter 4 pulled in as a dependency (per the bonus requirement), while the service stays intentionally lightweight/hand-rolled

## How it's structured
- `public/index.php` – boots the app, wires the router, controller, and service.
- `src/Core/Router.php` – minimal route matcher with path params.
- `src/Http/Controllers/CartController.php` – validates JSON payloads and shapes responses/meta timestamps.
- `src/Services/CartService.php` – business logic: normalize payloads, merge items, pricing math.
- `src/Repositories/CartRepository.php` – reads/writes `storage/cart.json`.
- `storage/cart.json` – the cart data store; delete the file to reset.

## Design choices (how/why)
- REST-ish JSON contract keeps the client simple and caches inspectable; every write returns the full cart so the frontend can treat the server as source of truth.
- No framework: tiny surface area, easy to read in one sitting, and trivial to swap storage later.
- File-backed storage to keep state between runs without needing a database; keeps the assessment runnable offline.
- CORS wide open for local dev so the Next.js app can call it without extra proxy config.

### CodeIgniter bonus dependency
- the requirements doc called out CodeIgniter as a bonus hence it's installed via Composer (`codeigniter4/framework`).
- Prep: ensure PHP's `ext-intl` is enabled (macOS/Homebrew: `brew install php-intl`), then run `composer install` from `backend/`.
- Usage: the current API stays hand-rolled; CodeIgniter classes are available via Composer autoload if you want to build on them.

## API routes
- `GET /api/cart`
- `POST /api/cart/add` – body: `{ productId, title, price, thumbnail, variant?, quantity }`
- `PUT /api/cart/update/{id}` – body: `{ quantity }`
- `DELETE /api/cart/remove/{id}`

Responses are JSON with a `data` payload and a `meta.generatedAt` timestamp the frontend uses for freshness.

## Run it locally
1. Install PHP 8.1+ and Composer.
2. `cd backend`
3. Install deps and generate autoloader: `composer install`
4. Start the server: `composer start` (serves `http://localhost:8001`)
5. Optional: clear `storage/cart.json` if you want a clean slate.

I designed the API to be predictable: every write returns the full cart, so the client can trust the server as source of truth.
=======
>>>>>>> 92add90e84e0401eaed2966cd5e4fd2730c904ae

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

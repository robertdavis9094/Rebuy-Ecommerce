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

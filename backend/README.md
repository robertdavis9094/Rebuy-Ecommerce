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

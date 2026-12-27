# Apex Shoes

Production-quality online shoe store built with Next.js (App Router), TypeScript, Tailwind CSS, Zustand, PostgreSQL/Prisma and Zod. The storefront matches the structure and polish level of the reference `outfitters.com.pk`, with fully original Apex Shoes branding, copy and placeholder artwork.

## Stack

- **Next.js 15 (App Router)** + **TypeScript (strict)**
- **Tailwind CSS 3** with design tokens measured from the reference (see `design-tokens.md`)
- **Zustand** for cart + wishlist persisted in `localStorage`
- **PostgreSQL (Neon) + Prisma** schema and seed (`prisma/schema.prisma`, `prisma/seed.ts`)
- **Zod** for checkout/newsletter/validation
- **Vitest** for unit tests (cart maths, filters, checkout)
- Deployable on **Vercel**

## What is included

- **Home**: announcement bar, sticky header with desktop mega menu + mobile drawer, hero, Men/Women/Juniors rails, Categories in Focus tabs, 3 promo banners, best sellers, Instagram community block, newsletter, footer.
- **Collection** (`/collections/[handle]`): breadcrumb, title, horizontal category chips, Filter & Sort drawer, product grid, Load more. Filters: category, colour, size, price range, gender, fit, season. Sorts: featured, most relevant, best selling, Aâ€“Z, Zâ€“A, price lowâ€“high/highâ€“low, date oldâ€“new/newâ€“old. **Filters, sort and page stay in the URL**.
- **Product** (`/products/[slug]`): 2:3 gallery with zoom & thumbnails (swipe on mobile), sticky buy box, colour swatches, size grid, size guide (EU/UK/US/cm), Add to Basket, sticky mobile add bar, details/care/delivery/returns accordions, related products.
- **Commerce**: search overlay with live results, quick add bottom sheet/card, cart drawer (420px), cart page, checkout, order confirmation, order tracking, login/signup, account/order history.
- **Admin** (`/admin`, auth required): products (status/stock/price updates), orders (status updates), banners (title/active).
- **Backend**: PostgreSQL/Prisma models (`Product`, `User`, `Order`, `OrderItem`, `Banner`). Server-side cart/checkout recalculates prices and checks stock.
- **Catalogue**: 48 seeded products across Men (Sneakers/Formal/Loafers/Boots/Sandals/Slippers/Sports), Women (Heels/Flats/Sneakers/Boots/Sandals/Slippers/Sports), Juniors (Boys/Girls/Toddlers/School Shoes/Sneakers/Sandals) and Accessories (Socks/Shoe Care/Belts/Bags). Clearly marked SVG placeholder images (never real brand imagery).

## Setup

```bash
npm install
cp .env.example .env
```

### Run with the mock catalogue (no database required)

The app reads the seeded JSON catalogue (`src/data/products.json`) and keeps demo orders/users in memory when `DATABASE_URL` is not configured. This is the fastest way to review the UI.

```bash
npm run dev
# http://localhost:3000
```

### Run with PostgreSQL (Neon) (production mode)

```bash
# set DATABASE_URL (Neon), CLOUDINARY_* (image storage), SESSION_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD in .env
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

### Regenerate placeholder assets / catalogue

```bash
npm run assets
```

## Environment variables

| Variable | Purpose | Default/placeholder |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string (Neon in production). When unset, the app uses the JSON catalogue and in-memory demo state. | _(unset = demo mode)_ |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (required for image uploads). | required for uploads |
| `CLOUDINARY_API_KEY` | Cloudinary API key (required for image uploads). | required for uploads |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (required for image uploads). | required for uploads |
| `SESSION_SECRET` | Secret for signed session cookies. **Replace in production.** | dev fallback (insecure) |
| `ADMIN_EMAIL` | Admin login email (seeded/bootstrapped). | `admin@apexshoes.pk` |
| `ADMIN_PASSWORD` | Admin login password. **Change in production.** | `change-me` |
| `NEXT_PUBLIC_SITE_URL` | Public URL for metadata/sitemap/robots. | `http://localhost:3000` |
| `PAYMENT_PROVIDER` | Provider selector (stub only). | `stub` |
| `PAYMENT_PROVIDER_MODE` | `test` / `live`. | `test` |

## Tests & quality

```bash
npm run lint   # TypeScript strict check (tsc --noEmit)
npm test       # Vitest: cart maths, filters, checkout
npm run build  # production build
```

## Deployment (Vercel)

1. Push the repo to GitHub.
2. Import into Vercel, set env vars above (use a real Postgres e.g. Neon/Supabase/Vercel Postgres).
3. Build command: `npm run build` (runs on Vercel). For DB: run `npm run db:push && npm run db:seed` once against the production database.

## Placeholders & sensible defaults (noted)

- **Brand assets**: original Apex Shoes SVG wordmark and SVG placeholder product/campaign images (all clearly marked â€œplaceholderâ€). Replace with real photography.
- **Contact details**: phone `+92 317 0002289`, email `Soledrop.site@gmail.com`, socials: [Instagram](https://www.instagram.com/soledrop.site?dmpr=MTY0d3B5emQ4MmsyYw==), [Facebook](https://www.facebook.com/share/p/1AER5tJmy9/), [X](https://x.com/soledropsite).
- **Payment**: Cash on Delivery is first-class. A **test-mode payment stub** exists behind a provider interface (`src/lib/payment.ts`); **no card details are collected or stored**. Instalment messaging is intentionally hidden until a real provider is connected.
- **Reviews/urgency**: no invented reviews, ratings or stock-urgency claims.
- **Auth**: demo HMAC password hashing for local/admin bootstrap; replace with a production auth provider (NextAuth/Auth.js) for real deployments.
- **Search**: client/server-side catalogue search (no external search service).
- **Newsletter**: validates and acknowledges sign-up; connect a real email provider (Resend/Mailchimp) in `src/app/api/newsletter/route.ts`.

## Design

Measured reference values and the final token set are documented in `design-tokens.md`. The UI is black/white/grey; product photography supplies colour; red is used only for sale prices and discount badges.

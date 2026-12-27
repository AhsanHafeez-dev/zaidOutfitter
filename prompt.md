# Build prompt: Apex Shoes online store

Copy everything below the line into your coding agent. Replace anything in [square brackets] first, or leave it and the agent will use placeholders.

---

## Role and goal

You are a senior e-commerce engineer and UI designer. Build a production-quality online shoe store called **Apex Shoes**.

Use https://outfitters.com.pk/ as the reference for layout, navigation, shopping flow and interaction quality. Match that level of polish and structure as closely as you can. The brand is entirely Apex Shoes: do not copy the reference's name, logo, product photos, campaign art, product names, written text or source code.

## Step 1: study the reference before coding

If you can open a browser, visit the home page, a collection page and a product page at 1440px and 375px. Record computed fonts, sizes, weights, colours, spacing, image ratios, header height, grid columns, hover effects and transition timings. Save them to `design-tokens.md` and use them in place of the defaults below. If the site is unreachable, use the defaults and tell me.

## Stack

- Next.js (App Router), TypeScript strict, Tailwind CSS
- Zustand for cart and wishlist, saved in localStorage
- PostgreSQL with Prisma, seeded with mock data
- Zod for validation
- Deployable on Vercel

## Brand

- Name: Apex Shoes. Make a simple original uppercase wordmark in SVG.
- Market: Pakistan. Currency format: `PKR 5,490`. Language: English.
- Voice: short, confident, plain.
- Contact: [phone], [email], [address], [Instagram link]

## Default design tokens

- Colours: background #FFFFFF, surface #F5F5F5, text #111111, muted #6B6B6B, border #E5E5E5, primary #000000, sale #D0021B, success #1E7B45
- Font: Inter, fallback Helvetica Neue and Arial
- Headings: uppercase, weight 700, tracking .04em. Hero 28px mobile, 40px desktop. Section 20px and 28px
- Product title 13px, meta 12px, price 14px weight 600, body 14px
- Spacing on a 4px scale. Square corners. 1px borders. Shadows only on overlays
- Breakpoints: 750px and 990px. Product grid: 2, 3, 4 columns
- Container 1600px. Side padding 12px mobile, 32px desktop
- Motion: 150ms fades, 250ms drawers and image swaps. Respect reduced motion

The interface is black, white and grey. Product photography supplies the colour. Red is only for sale prices and discount badges.

## Navigation

- Announcement bar: black, 32px, "[Free shipping on all prepaid orders]"
- Sticky white header: logo, tabs for Men, Women, Juniors, then search, account and cart with count. Mobile: hamburger left, logo centre
- Desktop mega menu per tab: New In, Sale, categories, collections, two image tiles
- Mobile: left drawer with three tabs and accordion categories
- Men: Sneakers, Formal, Loafers, Boots, Sandals, Slippers, Sports
- Women: Heels, Flats, Sneakers, Boots, Sandals, Slippers, Sports
- Juniors: Boys, Girls, Toddlers; School Shoes, Sneakers, Sandals
- Accessories: Socks, Shoe Care, Belts, Bags

## Pages

**Home**, in this order:

1. Full-width campaign hero (4:5 mobile, 21:9 desktop)
2. Product rails for Men, Women, Juniors with swipe and arrows
3. "Categories in Focus" with filter tabs
4. Three promo banners: Sneakers, Formal, Accessories
5. Best sellers
6. Instagram community block
7. Newsletter: "Join Apex", email field, button
8. Footer

**Collection:** breadcrumb, title, horizontal category chips, "Filter and sort" bar, product grid, load more.

- Filters with counts, Apply and Clear All: category, colour, size, price range, gender, fit (regular, wide), season
- Sort: featured, most relevant, best selling, A-Z, Z-A, price both ways, date both ways
- Filters, sort and page stay in the URL

**Product:** gallery with zoom and thumbnails (swipe on mobile), sticky buy box with title, price, colour swatches, size grid, size guide (EU, UK, US, cm), Add to Basket, sticky mobile add bar, accordions for details, care, delivery and returns, related products.

**Also:** search overlay with live results, cart page, checkout, order confirmation, order tracking, login and signup, account and order history, store locator, size guide, shipping, exchange and returns, payment help, about, contact, 404.

## Components

**Product card:** 2:3 image with second-image cross-fade on hover, "Add to Basket" quick add, title (2 lines max), category and gender line, price, colour swatches. Sale state shows red price, struck original and a percentage badge only when the discount is above zero. Include loading, sold out and coming soon states.

**Quick add:** "Select Size" panel with product name, price, colour, size buttons and size guide link. Bottom sheet on mobile, card overlay on desktop. Unavailable sizes are struck through and disabled.

**Cart drawer:** 420px from the right, "Item added to your cart", line items with quantity and remove, subtotal, delivery estimate "[5 to 7] working days", View cart, Check out, Continue shopping, and an empty state.

**Footer:** shopping guide, exchange and returns, shipping, how to buy, payment, about, stores, contact, login, newsletter, social, "© [current year] Apex Shoes". Four columns on desktop, accordions on mobile.

## Data and backend

Product: id, slug, title, description, gender, category, fit, season, price, compareAtPrice, images, variants (SKU, colour, EU size, stock), status, createdAt.

- Seed 48 products across all categories with clearly marked placeholder images
- Server calculates all prices and totals and checks stock at checkout
- Admin panel behind authentication: products, stock, orders, order status, banners

## Checkout

Guest or logged-in, address form with Pakistani cities and phone format. Cash on delivery first. Add a payment provider interface with a test-mode stub. Never store card details. Show instalment messaging only if I connect a real provider.

## Quality bar

- Mobile first; check 375, 768 and 1440px
- WCAG 2.2 AA, full keyboard use, visible focus, focus trapping in drawers, 44px touch targets
- Lighthouse 90+ on performance, accessibility, best practices and SEO
- Metadata, product structured data, sitemap, robots
- Optimised images with reserved space to prevent layout shift
- No invented reviews, ratings or stock urgency messages
- Tests for cart maths, filters and checkout

## How to work

Build in this order, and after each stage run it, screenshot it at mobile and desktop, fix problems, then continue:

1. Setup, tokens, database, seed data
2. Header, menus, footer
3. Product card, quick add, cart drawer
4. Home
5. Collection, search, filters
6. Product page
7. Checkout, accounts, order tracking
8. Admin
9. Accessibility, performance, SEO, tests

Finish with a README covering setup, environment variables, deployment and everything still using placeholders. Ask me only when a decision blocks progress; otherwise pick a sensible default and note it.

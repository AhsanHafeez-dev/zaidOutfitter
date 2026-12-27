# Fashion E-commerce Design System (modelled on outfitters.com.pk)

Build spec for an AI coding model. Researched 26 December 2026.

## 0. How to read this

- **[O] Observed**: taken from the site's page text (structure, labels, content, behaviour).
- **[P] Proposed**: a design default chosen to suit this kind of store. The site's CSS could not be read, so **no colour, font, size, spacing, ratio or animation value here is measured**. Run the script in section 12 to replace them with real values.

Use your own brand name, logo, photography and copy. This spec describes patterns, not assets.

## 1. Design language

[P] unless marked.

- **Character:** youth streetwear and smart casual. Clean, image-led, catalogue-dense.
- **Principle:** photography supplies the colour; the interface stays black, white and grey.
- **Accent:** red, only for sale price and discount badge.
- **Shape:** square corners, 1px hairline borders, no drop shadows except on overlays.
- **Voice:** short uppercase headings, plain labels.
- **Commerce cues [O]:** sale percentages, instalment messaging, size selection straight from the card, free shipping on prepaid orders.

## 2. Tokens [P]

```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f5f5f5;
  --color-text: #111111;
  --color-text-muted: #6b6b6b;
  --color-border: #e5e5e5;
  --color-primary: #000000;
  --color-on-primary: #ffffff;
  --color-sale: #d0021b;
  --color-success: #1e7b45;
  --color-overlay: rgba(0, 0, 0, 0.45);

  --font-sans: "Inter", "Helvetica Neue", Arial, sans-serif;

  --fs-11: 0.6875rem;
  --fs-12: 0.75rem;
  --fs-13: 0.8125rem;
  --fs-14: 0.875rem;
  --fs-16: 1rem;
  --fs-20: 1.25rem;
  --fs-28: 1.75rem;
  --fs-40: 2.5rem;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  --radius: 0;
  --border: 1px solid var(--color-border);
  --shadow-overlay: 0 8px 32px rgba(0, 0, 0, 0.12);
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --dur-fast: 150ms;
  --dur-base: 250ms;
  --dur-slow: 400ms;

  --z-header: 100;
  --z-overlay: 200;
  --z-drawer: 210;
  --z-toast: 300;
  --container: 1600px;
  --gutter: 12px;
}
@media (min-width: 990px) {
  :root {
    --gutter: 32px;
  }
}
```

### Type roles

| Role                 | Size (mobile / desktop) | Weight | Case     | Tracking |
| -------------------- | ----------------------- | ------ | -------- | -------- |
| Hero title           | 28 / 40                 | 700    | UPPER    | .02em    |
| Section title        | 20 / 28                 | 700    | UPPER    | .04em    |
| Nav tab              | 13 / 13                 | 600    | UPPER    | .08em    |
| Product title        | 12 / 13                 | 400    | Title    | 0        |
| Meta (fit, audience) | 11 / 12                 | 400    | Title    | 0        |
| Price                | 13 / 14                 | 600    | -        | 0        |
| Button               | 12 / 13                 | 600    | UPPER    | .08em    |
| Body                 | 14 / 14                 | 400    | Sentence | 0        |

Line height: 1.15 headings, 1.5 body. Inputs use 16px on mobile to stop iOS zoom.

## 3. Layout [P]

| Breakpoint | Width        | Product columns | Grid gap (x / y) |
| ---------- | ------------ | --------------- | ---------------- |
| Mobile     | under 750px  | 2               | 8 / 24           |
| Tablet     | 750-989px    | 3               | 12 / 32          |
| Desktop    | 990px and up | 4               | 16 / 40          |

- Banners are full-bleed. Text and grids sit inside `--container` with `--gutter`.
- Section spacing: 32px mobile, 64px desktop.
- Image ratios: product 2:3, hero 4:5 mobile and 21:9 desktop, category tile 3:4.

## 4. Information architecture [O]

- **Top tabs:** Men, Women, Juniors.
- **Each menu:** New In, seasonal campaign, Sale (up to 50% off), then categories: Outerwear, Sweaters, Sweatshirts, Hoodies, T-Shirts, Shirts, Polos, Shorts, Jeans, Trousers, Activewear, Underwear, Footwear, Fragrances, Accessories.
- **Women and Juniors add where relevant:** Skirts, Dresses, Jumpsuits, Bags and Backpacks.
- **Juniors groups:** Toddler Girls 6M-6Y, Girls 6-14Y, Toddler Boys 6M-6Y, Boys 6-14Y.
- **Collections:** Essentials, Artisanal, a lab line, Going Out, seasonal Sweats.
- **Utilities:** Help, Contact, Track Order, Scan Barcode, Log in, Search, Cart.

## 5. Components

Anatomy marked [O]; measurements and states [P].

### 5.1 Announcement bar

32px, black background, white 12px centred text. Message: free shipping on prepaid orders [O], repeated [O]. Optional marquee, 20s linear; pause on hover and stop under reduced motion.

### 5.2 Header

- Sticky, white, bottom hairline. Height 56px mobile, 64px desktop.
- Desktop: logo left, tabs centre-left, search / account / cart icons right.
- Mobile: hamburger left, logo centred, search and cart right.
- Icons 20px, 1.5px stroke, inside 44px hit areas. Cart shows a count badge.

### 5.3 Mega menu (desktop)

Full-width white panel below the header. Columns: highlights, categories, collections, image tiles (280px source [O]). Opens on hover after 100ms and on keyboard focus or Enter. Closes on Escape.

### 5.4 Mobile menu

Left drawer, width min(100%, 400px). Three tabs at top, accordion categories, utility links at bottom.

### 5.5 Product card

Order, top to bottom:

1. Image [O], linking to the product. Hover (pointer devices): cross-fade to second image, 250ms.
2. "Add to Basket" quick add [O]. Desktop: bar over the image bottom, on hover or focus. Touch: always visible.
3. Title [O], max 2 lines.
4. Meta [O]: `Relaxed Fit | Men`, optionally prefixed by colour count (`2 Colors`).
5. Price [O]: `PKR 5,490`. On sale: red sale price, struck grey original, `-40%` badge.
6. Instalment line [O]: `Pay in 3 Installments of Rs. {amount}` with provider logo.
7. Colour swatches [O], 14px squares, selected one ringed.
8. Sizes [O].

States: default, hover, focus-visible, loading (grey skeleton), sold out (dim image, label, disabled add), coming soon [O].

Show the badge only when the discount is above 0. The live markup contains `-0%` strings on full-price items [O].

### 5.6 Size selector and quick add

Panel titled "Select Size" [O] with product name, fit, price, colour [O] and size buttons. Mobile: bottom sheet. Desktop: overlay on the card. Buttons min 44x40px, 1px border; selected is black fill; unavailable is struck through and disabled. Include a Size Guide link [O]. Choosing a size adds the item and opens the cart drawer.

### 5.7 Buttons and inputs

| Variant   | Style                                     |
| --------- | ----------------------------------------- |
| Primary   | black fill, white text, 48px high         |
| Secondary | white, 1px black border; inverts on hover |
| Text link | underline, 2px offset                     |
| Disabled  | #CCCCCC fill, not-allowed cursor          |

Inputs: 48px, 1px #CCCCCC, black on focus. Errors in red with text, not colour alone. Focus ring: 2px black outline, 2px offset.

### 5.8 Cart drawer

Right side, min(100%, 420px), overlay behind, focus trapped. Contains: "Item added to your cart" [O], line items (thumbnail, title, size, colour, price, quantity stepper, remove), total in PKR [O], instalment explainer [O], delivery note of 5-7 working days [O], View cart / Check out / Continue shopping [O]. Empty state: "Your cart is empty" [O].

### 5.9 Category chips

Horizontal scroll row: All, then categories [O]. 36px high, 1px border, active is black fill. Sync with URL (`?constraint=jeans` [O]).

### 5.10 Filter and sort

- Heading "Filter and sort", "Remove all" link [O].
- Accordion groups with checkboxes and counts, Apply and Clear All [O].
- Groups [O]: Product type, Colour, Size (alpha, waist 30-38, shoe 39-46, Free), Season, Price, Gender, Fit Type.
- Sort [O]: Featured, Most relevant, Best selling, A-Z, Z-A, Price low-high, high-low, Date old-new, new-old.
- [P] Drawer on all sizes. Use clean price ranges; the live price list mixes in campaign tags.

### 5.11 Footer

- Links [O]: Shopping Guide, Exchange & Returns, Shipping & Deliveries, How To Buy, Payment, About Us, Retail Stores, Contact Us, Log In / Sign Up.
- Newsletter [O]: heading, one-line benefit, email field, sign-up button.
- Community / Instagram block [O].
- Copyright line [O].
- [P] 4 columns on desktop, accordions on mobile, top hairline.

## 6. Page templates

### Home [O order, approximately]

1. Announcement + header
2. Campaign hero banners
3. Product rails by audience: Men, Women, Girls, Boys, Toddlers
4. "Categories in Focus" with filter tabs (Outerwear, Sweatshirts & Hoodies, Sweaters)
5. Promo banners for denim, footwear, accessories (up to 50% off)
6. Girls and Boys best sellers
7. You May Also Like
8. Community, newsletter, footer

[P] Rails: horizontal scroll-snap, 2.2 cards visible on mobile, 4-5 on desktop with arrows.

### Collection [O]

Breadcrumb (`HOME / MEN / NEW IN`), title, category chips, filter and sort bar, product grid, load more from `?page=2`.

### Product [P]

Desktop: 60% image gallery (2-column stack), 40% sticky buy box: title, meta, price, instalment line, colour, size + guide, Add to Basket, accordions (details, care, delivery, returns), related products. Mobile: swipe carousel, then buy box, with a sticky add bar.

### Others [P]

Search overlay with live results, cart page, order tracking, store locator, auth, content pages, 404.

## 7. Motion [P]

| Element        | Motion            |
| -------------- | ----------------- |
| Drawer / sheet | slide, 250ms      |
| Overlay        | fade, 150ms       |
| Image swap     | cross-fade, 250ms |
| Accordion      | height, 250ms     |

Honour `prefers-reduced-motion`.

## 8. Accessibility [P]

WCAG 2.2 AA contrast, 44px targets, full keyboard use, skip link, alt text from product name and colour, live region for cart updates, labelled swatches and sizes.

## 9. Data model [P]

```ts
type Variant = { sku: string; color: string; size: string; available: boolean };
type Product = {
  id: string;
  handle: string;
  title: string;
  audience:
    | "Men"
    | "Women"
    | "Girls"
    | "Boys"
    | "Toddler Girls"
    | "Toddler Boys";
  category: string;
  fit?: string;
  season?: string;
  price: number; // PKR
  compareAtPrice?: number; // set only when on sale
  installmentAmount?: number; // from the provider; do not compute as price/3
  images: { src: string; alt: string; color: string }[];
  variants: Variant[];
  status: "active" | "coming_soon" | "sold_out";
};
```

Format money as `PKR 5,490`.

## 10. Implementation

The live store appears to run on Shopify (its image paths use `/cdn/shop/files/`) [O].

- **Custom storefront [P]:** Next.js, TypeScript, Tailwind, Zustand for cart.
- **Shopify [P]:** Liquid theme with editable sections, Ajax Cart API for the drawer.
- Images: responsive `srcset` (grid source width 533 [O]), lazy-load below the fold, reserve aspect ratio.

```js
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    screens: { md: "750px", lg: "990px" },
    extend: {
      colors: {
        ink: "#111111",
        muted: "#6B6B6B",
        line: "#E5E5E5",
        surface: "#F5F5F5",
        sale: "#D0021B",
      },
      fontFamily: { sans: ["Inter", "Helvetica Neue", "Arial", "sans-serif"] },
      maxWidth: { page: "1600px" },
    },
  },
};
```

## 11. Prompt for the coding model

> Build a mobile-first fashion store using this spec. Use my brand name and placeholder images. Order: tokens, header and menus, product card and quick add, cart drawer, home, collection with filters, product page. Use mock data matching section 9. Treat [P] values as defaults I may change. Include hover, focus, loading, empty and error states. Check at 375px, 768px and 1440px.

## 12. Get the real visual values

Open the site in desktop Chrome, press F12, open Console, paste this and press Enter. It copies the measured styles to your clipboard.

```js
(() => {
  const props = [
    "fontFamily",
    "fontSize",
    "fontWeight",
    "lineHeight",
    "letterSpacing",
    "textTransform",
    "color",
    "backgroundColor",
    "borderRadius",
    "border",
    "padding",
    "height",
  ];
  const tally = {};
  document.querySelectorAll("body, body *").forEach((el) => {
    const s = getComputedStyle(el);
    props.forEach((p) => {
      tally[p] ??= {};
      tally[p][s[p]] = (tally[p][s[p]] || 0) + 1;
    });
  });
  const top = Object.fromEntries(
    Object.entries(tally).map(([p, v]) => [
      p,
      Object.entries(v)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10),
    ]),
  );
  const vars = {};
  const root = getComputedStyle(document.documentElement);
  for (const n of root)
    if (n.startsWith("--")) vars[n] = root.getPropertyValue(n).trim();
  const ratios = [...document.images]
    .filter((i) => i.naturalWidth > 200)
    .slice(0, 20)
    .map((i) => (i.naturalWidth / i.naturalHeight).toFixed(2));
  copy(JSON.stringify({ viewport: innerWidth, top, vars, ratios }, null, 2));
})();
```

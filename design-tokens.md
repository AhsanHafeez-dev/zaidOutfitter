# Apex Shoes — measured design tokens

Reference studied: `https://outfitters.com.pk/` (home, `/collections/men-footwear`, `/collections/men-footwear/products/f1282-103`) in Chromium at **375px, 768px and 1440px**, 26 December 2026. Values below are **computed styles from the live page** (via the section 12 script and targeted element reads), not estimates.

## Measured reference values

### Typography
- Font stack: `"Neue Haas Grotesk Display Pro", -apple-system, BlinkMacSystemFont, Arial, sans-serif` (proprietary; Apex uses `Inter` with the same geometric-grotesk fallback chain).
- Body: `15px` mobile / `16px` desktop, weight `400`, letter-spacing `0.6px`, colour `rgba(18,18,18,0.75)`, line-height `28.8px` (~1.8 on some wrappers; `1.5` used for Apex body copy).
- Nav top tabs: `16px`, weight `300–500`, `uppercase`, letter-spacing normal.
- Mega-menu highlights: `18px` / `500` / `uppercase` / `0.6px`; menu categories: `14px` / `400` / `uppercase` / `0.6px`.
- Section headings: `12px` mobile, `14px` desktop, `uppercase`, weight `500`, letter-spacing `0.6px` (the reference's section labels are intentionally small; Apex keeps the prompt's larger 20/28px display headings for hierarchy while using the measured `12/14px` uppercase style for eyebrows and utility headings).
- Product card title: `11px` mobile / `12px` desktop, weight `400`, `uppercase`, letter-spacing `0.6px`, colour `rgb(0,0,0)`, line-height `14px`.
- Product card price: `10px` mobile / `14px` desktop, weight `800`, letter-spacing `1px`, colour `rgb(18,18,18)`.
- Product page H1: `14px`, weight `500`, letter-spacing `0.6px`, colour `rgb(18,18,18)`.
- Primary button ("Add to cart"): `15px`, weight `500`, `uppercase`, letter-spacing `1px`, height `47px`, fill `rgb(18,18,18)`, white text.

### Colour (computed frequencies, top values)
- White `#FFFFFF` page background, `rgba(255,255,255,0.9)` sticky header.
- Primary ink `#121212` (`rgb(18,18,18)`), headings/black `#000000`, body `rgba(18,18,18,0.75)`.
- Muted surface `#F3F3F3` (`rgb(243,243,243)`), hairline `rgba(18,18,18,0.1)`.
- Sale red observed `rgb(252,11,11)` on 72 nodes. **Adapted to `#D0021B`** for WCAG 2.2 AA contrast on white (5.66:1 vs 4.05:1).
- Border radius: `0px` on 38,873 of 38,894 measured nodes. Square corners confirmed.
- Shadows: all `--*-shadow-visible` custom properties are `0`; overlays only.

### Layout & spacing
- Announcement text observed: `"Enjoy free shipping on all prepaid orders!"`; commerce cue `"Pay in 3 Installments of ..."`. (Installment messaging is omitted in Apex per the prompt because no payment provider is connected.)
- `--header-height: 86px` declared; measured `<header>` height `59px` desktop / `51px` mobile; horizontal padding `32px` desktop / `15px` mobile.
- `--page-width: 120rem` (1920px); content padded `32px` desktop. Apex uses the prompt's `1600px` container with `32px` desktop / `12px` mobile gutter.
- Product image ratio: `644/965 = 0.667` (2:3) on every sampled product image.
- Hero image ratio: `1438/727 ≈ 1.98` (≈21:9 / 2:1) at 1440 and 768; `373/622 = 0.60` (3:5 ≈ 4:5) at 375.
- Card sizes: `185×278` mobile (2-col, ~3px horizontal / 20px vertical grid spacing), `252×378` tablet (3-col), up to `477×715` in 3-col desktop rails; desktop grid spacing `6px` horizontal / `40px` vertical.
- Product page 1440: gallery left (~55%), sticky buy box right `x=788, w=644`; mobile 375: stacked, buy box full width `373px`.

### Motion (from CSS custom properties)
- `--duration-default: .2s`, `--duration-short: .1s`, `--duration-medium: .3s`, `--duration-long: .5s`, `--duration-announcement-bar: .25s`.
- Hero image transition: `opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)`.
- `--animation-fade-in: fadeIn .6s cubic-bezier(0,0,.3,1)`.
- Apex keeps the prompt motion values: `150ms` overlay fade, `250ms` drawer & image cross-fade, `cubic-bezier(0.2,0.7,0.2,1)`, disabled under `prefers-reduced-motion`.

## Final Apex token set (measured values + prompt constraints)

```css
:root {
  --color-bg: #ffffff;
  --color-surface: #f3f3f3;      /* measured #F3F3F3 */
  --color-text: #121212;         /* measured rgb(18,18,18) */
  --color-text-strong: #000000;  /* measured headings */
  --color-text-muted: #606060;   /* measured rgba(18,18,18,0.75) on white ≈ #5A5A5A; AA-safe #606060 */
  --color-border: #e5e5e5;       /* measured rgba(18,18,18,0.1) ≈ #E5E5E5 */
  --color-primary: #121212;      /* measured button/banner fill */
  --color-on-primary: #ffffff;
  --color-sale: #d0021b;         /* adapted from measured #FC0B0B for AA */
  --color-success: #1e7b45;
  --color-overlay: rgba(0, 0, 0, 0.45);

  --font-sans: "Inter", "Neue Haas Grotesk Display Pro", "Helvetica Neue", Arial, sans-serif;

  --fs-11: 0.6875rem;
  --fs-12: 0.75rem;
  --fs-13: 0.8125rem;
  --fs-14: 0.875rem;
  --fs-15: 0.9375rem;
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
  --header-height: 56px;
}
@media (min-width: 990px) {
  :root { --gutter: 32px; --header-height: 64px; }
}
```

### Breakpoints & grid (prompt layout with measured image ratios)
| Width | Columns | Gap X / Y | Card width @ container |
| --- | --- | --- | --- |
| < 750px | 2 | 8px / 24px | ~175px |
| 750–989px | 3 | 12px / 32px | ~230px |
| ≥ 990px | 4 | 16px / 40px | ~365px |

- Product image `2:3`, category tile `3:4`, hero `4:5` mobile / `21:9` desktop.
- Headings uppercase, weight 700, tracking `.04em`; hero 28/40px, section 20/28px; product title 13px, meta 12px, price 14px/600, body 14px.
- Focus ring: 2px solid `#121212`, 2px offset. Touch targets ≥ 44px.

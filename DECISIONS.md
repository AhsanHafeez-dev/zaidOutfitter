# Decisions

- **Stack**: Kept existing Next.js (App Router) + TypeScript + Tailwind codebase and extended it. Added Prisma/PostgreSQL schema per spec; Zod validation on inputs.
- **Theme**: Reused existing Apex Shoes theme/components (Inter, black/white palette, header/footer/product cards). New admin/store pages use the same design tokens.
- **Database is source of truth**: Categories, products, variants, coupons, orders, and dashboard stats are read from PostgreSQL (Neon) via Prisma. No mock/JSON catalogue is used by the running app.
- **Cloudinary uploads**: Payment proofs and product/category images are uploaded to Cloudinary via the `cloudinary` SDK (env: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`). The storage interface keeps the `fileKey` + URL resolution shape; uploaded records store the Cloudinary secure URL.
- **Passwords**: Admin passwords are hashed with `bcryptjs` (bcrypt) as allowed by spec. First admin is created by `npm run db:seed` from `ADMIN_EMAIL`/`ADMIN_PASSWORD`.
- **Sessions/CSRF**: Secure HTTP-only signed session cookie (`SameSite=Lax`, `Secure` in production). State-changing admin/customer POST/PATCH/DELETE API routes require same-origin check (CSRF protection for cookie-authenticated requests).
- **Pricing**: Server calculates all totals in whole PKR (rounded half up). Unit = `variant.price ?? product.basePrice`; product discount applied per unit; percent coupon applies per eligible unit, fixed coupon applies once per order capped at eligible total; COD surcharge applied once per order after discounts.
- **COD surcharge**: Default PKR 300 for COD orders outside Karachi (case-insensitive). Karachi COD and all NayaPay orders have no surcharge. Values come from `settings`.
- **Coupon use**: Coupon usage is counted atomically inside the order transaction (`updateMany` with limit guard). On cancellation, usage is released atomically.
- **Stock**: Stock is decremented in the order transaction with a stock guard; restored when admin cancels an order.
- **Receipt access**: Receipt is accessible from the same browser session (receipt token cookie set at order placement) or by providing the order mobile number.
- **Tracking privacy**: Public tracking shows status timeline/items/totals/payment status only; no full address, phone, or payment proof.
- **Category deletion**: Empty delete confirms; non-empty requires move/delete-all dialog. Move/delete-all runs in a transaction. Delete-all hides products (soft delete) so past orders/stats remain intact.
- **Order with multiple categories**: Dashboard overall totals count order once; category breakdown counts order/item value under each category and labels this behavior.
- **Routes**: Implemented spec routes (`/category/[slug]`, `/product/[slug]`, `/search`, `/order/[trackingNumber]/receipt`, `/track`) and kept legacy routes as redirects/compat where practical.

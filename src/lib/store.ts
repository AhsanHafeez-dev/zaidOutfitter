import "server-only";
import { cache } from "react";
import { getPrisma } from "./db";
import { roundPkr, slugify } from "./format";
import { getSettings } from "./settings";

export type DbProduct = Awaited<ReturnType<typeof getPublishedProducts>>[number];

function activeDiscount(product: {
  basePrice: number;
  discountType: "PERCENT" | "FIXED" | null;
  discountValue: number | null;
  discountStart: Date | null;
  discountEnd: Date | null;
}, now = new Date()) {
  const { discountType, discountValue, discountStart, discountEnd, basePrice } = product;
  if (!discountType || discountValue == null) return { amount: 0, label: null as string | null };
  if (discountStart && now < discountStart) return { amount: 0, label: null as string | null };
  if (discountEnd && now > discountEnd) return { amount: 0, label: null as string | null };
  const raw = discountType === "PERCENT" ? (basePrice * discountValue) / 100 : discountValue;
  const amount = Math.max(0, Math.min(basePrice, roundPkr(raw)));
  const label = discountType === "PERCENT" ? `${discountValue}% off` : `PKR ${discountValue} off`;
  return { amount, label };
}

export function computeUnitPrice(basePrice: number, variantPrice: number | null, product: Parameters<typeof activeDiscount>[0], now = new Date()) {
  const original = variantPrice ?? basePrice;
  const discount = activeDiscount({ ...product, basePrice: original }, now);
  const final = Math.max(0, original - discount.amount);
  return { original, discount: discount.amount, final, discountLabel: discount.label };
}

export const getVisibleCategories = cache(async function getVisibleCategories() {
  return getPrisma().category.findMany({
    where: { isVisible: true },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
});

export const getCategoryBySlug = cache(async function getCategoryBySlug(slug: string) {
  return getPrisma().category.findFirst({
    where: { slug, isVisible: true },
  });
});

const productInclude = {
  category: true,
  images: { orderBy: [{ sortOrder: "asc" as const }] },
  variants: { orderBy: [{ color: "asc" as const }, { size: "asc" as const }] },
};

export async function getPublishedProducts(opts?: { categorySlug?: string; search?: string; limit?: number }) {
  const now = new Date();
  const rows = await getPrisma().product.findMany({
    where: {
      status: "PUBLISHED",
      deletedAt: null,
      category: { isVisible: true, ...(opts?.categorySlug ? { slug: opts.categorySlug } : {}) },
      ...(opts?.search ? {
        OR: [
          { name: { contains: opts.search, mode: "insensitive" } },
          { description: { contains: opts.search, mode: "insensitive" } },
        ],
      } : {}),
    },
    include: productInclude,
    orderBy: [{ createdAt: "desc" }],
    take: opts?.limit,
  });
  return rows.map((p) => decorateProduct(p, now));
}

export const getPublishedProductBySlug = cache(async function getPublishedProductBySlug(slug: string) {
  const row = await getPrisma().product.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null, category: { isVisible: true } },
    include: productInclude,
  });
  return row ? decorateProduct(row, new Date()) : null;
});

export async function getRelatedProducts(categoryId: string, excludeProductId: string) {
  const rows = await getPrisma().product.findMany({
    where: { categoryId, id: { not: excludeProductId }, status: "PUBLISHED", deletedAt: null, category: { isVisible: true } },
    include: productInclude,
    orderBy: [{ createdAt: "desc" }],
    take: 4,
  });
  return rows.map((p) => decorateProduct(p, new Date()));
}

function decorateProduct<T extends {
  id: string; categoryId: string; name: string; slug: string; description: string;
  basePrice: number; costPrice: number; discountType: "PERCENT" | "FIXED" | null; discountValue: number | null;
  discountStart: Date | null; discountEnd: Date | null; status: "DRAFT" | "PUBLISHED"; createdAt: Date;
  category: { id: string; name: string; slug: string };
  images: { id: string; url: string; sortOrder: number; isMain: boolean }[];
  variants: { id: string; productId: string; color: string; size: string; price: number | null; costPrice: number | null; imageUrl: string | null; stock: number; sku: string; isActive: boolean }[];
}>(p: T, now: Date) {
  const mainImage = p.images.find((i) => i.isMain)?.url || p.images[0]?.url || "/images/brand/pic.jpeg";
  const variants = p.variants.map((v) => {
    const pricing = computeUnitPrice(p.basePrice, v.price, p, now);
    return {
      ...v,
      effectivePrice: pricing.final,
      originalPrice: pricing.original,
      discountAmount: pricing.discount,
      discountLabel: pricing.discountLabel,
      imageUrl: v.imageUrl || mainImage,
      inStock: v.isActive && v.stock > 0,
    };
  });
  const active = variants.filter((v) => v.isActive);
  const prices = (active.length ? active : variants).map((v) => v.effectivePrice);
  const originalPrices = (active.length ? active : variants).map((v) => v.originalPrice);
  const minPrice = prices.length ? Math.min(...prices) : p.basePrice;
  const maxPrice = prices.length ? Math.max(...prices) : p.basePrice;
  const compareAt = Math.max(...originalPrices, 0);
  const hasDiscount = active.some((v) => v.discountAmount > 0);
  return {
    ...p,
    mainImage,
    variants,
    minPrice,
    maxPrice,
    compareAtPrice: hasDiscount ? compareAt : null,
    hasDiscount,
    discountPercent: hasDiscount && compareAt > 0 ? Math.round(((compareAt - minPrice) / compareAt) * 100) : 0,
    inStock: active.some((v) => v.inStock),
  };
}

export function productPriceLabel(product: { minPrice: number; maxPrice: number }) {
  if (product.minPrice === product.maxPrice) return `PKR ${product.minPrice.toLocaleString("en-PK")}`;
  return `PKR ${product.minPrice.toLocaleString("en-PK")} - PKR ${product.maxPrice.toLocaleString("en-PK")}`;
}

export async function getStorefrontHome() {
  const [categories, products] = await Promise.all([getVisibleCategories(), getPublishedProducts({ limit: 24 })]);
  return { categories, products };
}

export async function getAdminCategories() {
  return getPrisma().category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });
}

export async function getAdminProducts() {
  return getPrisma().product.findMany({
    where: { deletedAt: null },
    include: { category: true, images: { orderBy: { sortOrder: "asc" } }, variants: true, _count: { select: { coupons: true } } },
    orderBy: [{ createdAt: "desc" }],
  });
}

export function ensureUniqueSlug(base: string) { return slugify(base); }

export async function getCartQuote(input: {
  items: { productId: string; variantId: string; quantity: number }[];
  couponCode?: string;
  city?: string;
  paymentMethod?: "NAYAPAY" | "COD";
}) {
  const settings = await getSettings();
  const now = new Date();
  const items = input.items.filter((i) => i.quantity > 0);
  const ids = [...new Set(items.map((i) => i.variantId))];
  const variants = ids.length ? await getPrisma().variant.findMany({
    where: { id: { in: ids } },
    include: { product: { include: { category: true, images: { orderBy: { sortOrder: "asc" } } } } },
  }) : [];
  const byId = new Map(variants.map((v) => [v.id, v]));

  const lines = [] as Array<{
    productId: string; variantId: string; categoryId: string; productName: string; categoryName: string;
    color: string; size: string; imageUrl: string; quantity: number; sku: string;
    unitOriginal: number; unitDiscount: number; unitFinal: number; unitCost: number; lineTotal: number;
    stock: number; isActive: boolean; available: boolean; message?: string;
  }>;
  const changes: string[] = [];

  for (const item of items) {
    const v = byId.get(item.variantId);
    if (!v || v.productId !== item.productId || !v.product || v.product.deletedAt || v.product.status !== "PUBLISHED" || !v.product.category.isVisible) {
      changes.push("An item in your cart is no longer available.");
      continue;
    }
    const pricing = computeUnitPrice(v.product.basePrice, v.price, v.product, now);
    const mainImage = v.product.images.find((i) => i.isMain)?.url || v.product.images[0]?.url || "/images/brand/pic.jpeg";
    const available = v.isActive && v.stock >= item.quantity;
    if (!v.isActive) changes.push(`${v.product.name} (${v.color || "Standard"}${v.size ? ` / ${v.size}` : ""}) is no longer available.`);
    else if (v.stock < item.quantity) changes.push(`${v.product.name} (${v.color || "Standard"}${v.size ? ` / ${v.size}` : ""}) has only ${v.stock} left in stock.`);
    lines.push({
      productId: v.productId,
      variantId: v.id,
      categoryId: v.product.categoryId,
      productName: v.product.name,
      categoryName: v.product.category.name,
      color: v.color,
      size: v.size,
      imageUrl: v.imageUrl || mainImage,
      quantity: item.quantity,
      sku: v.sku,
      unitOriginal: pricing.original,
      unitDiscount: pricing.discount,
      unitFinal: pricing.final,
      unitCost: v.costPrice ?? v.product.costPrice ?? 0,
      lineTotal: pricing.final * item.quantity,
      stock: v.stock,
      isActive: v.isActive,
      available,
      message: !v.isActive ? "Unavailable" : v.stock < item.quantity ? `Only ${v.stock} left` : undefined,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.unitOriginal * l.quantity, 0);
  const productDiscount = lines.reduce((s, l) => s + l.unitDiscount * l.quantity, 0);
  const afterProductDiscount = lines.reduce((s, l) => s + l.lineTotal, 0);

  let couponDiscount = 0;
  let couponError: string | undefined;
  let coupon: { id: string; code: string; type: "PERCENT" | "FIXED"; value: number; productId: string } | null = null;
  const code = input.couponCode?.trim().toUpperCase();
  if (code) {
    const found = await getPrisma().coupon.findUnique({ where: { code }, include: { product: true } });
    if (!found || !found.isActive) couponError = "This coupon code is invalid.";
    else if (found.startsAt && now < found.startsAt) couponError = "This coupon is not active yet.";
    else if (found.expiresAt && now > found.expiresAt) couponError = "This coupon has expired.";
    else if (found.usedCount >= found.usageLimit) couponError = "This coupon has reached its usage limit.";
    else {
      const eligible = lines.filter((l) => l.productId === found.productId);
      if (eligible.length === 0) couponError = "This coupon does not apply to the items in your cart.";
      else {
        coupon = { id: found.id, code: found.code, type: found.type, value: found.value, productId: found.productId };
        if (found.type === "PERCENT") {
          couponDiscount = eligible.reduce((s, l) => s + roundPkr((l.unitFinal * found.value) / 100) * l.quantity, 0);
        } else {
          const eligibleTotal = eligible.reduce((s, l) => s + l.lineTotal, 0);
          couponDiscount = Math.min(found.value, eligibleTotal);
        }
        couponDiscount = Math.max(0, Math.min(couponDiscount, afterProductDiscount));
      }
    }
  }

  const codSurcharge = input.paymentMethod === "COD" && input.city && input.city.toLowerCase() !== settings.homeCity.toLowerCase()
    ? settings.codSurcharge
    : 0;
  const total = Math.max(0, afterProductDiscount - couponDiscount + codSurcharge);

  return {
    lines,
    subtotal,
    productDiscount,
    couponDiscount,
    codSurcharge,
    total,
    coupon,
    couponError,
    changes,
    settings,
    allAvailable: lines.length > 0 && lines.every((l) => l.available),
  };
}

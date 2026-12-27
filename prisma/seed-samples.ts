/**
 * Adds 24 varied sample products across 12 categories using the existing local
 * SVG assets in public/images/categories/ and public/images/products/.
 *
 * Safe & idempotent:
 * - Never modifies or deletes existing products, orders, or coupons.
 * - All added products have deletedAt = null and no attached orders, so they
 *   can be freely edited or deleted later from the admin dashboard.
 *
 * Run with: npx tsx prisma/seed-samples.ts
 */
import fs from "node:fs";
import path from "node:path";
import { DiscountType, PrismaClient, ProductStatus } from "@prisma/client";

const prisma = new PrismaClient();

type JsonImage = { src: string; alt: string; color: string };
type JsonVariant = { sku: string; color: string; size: string; stock: number };
type JsonProduct = {
  id: string;
  slug: string;
  title: string;
  description: string;
  gender: string;
  category: string;
  fit: string;
  season: string;
  price: number;
  compareAtPrice: number | null;
  images: JsonImage[];
  variants: JsonVariant[];
  status: string;
};

type SampleSpec = {
  slug: string;
  discountType?: DiscountType | null;
  discountValue?: number | null;
  status?: ProductStatus;
  /** Optional price override per color (added to basePrice). */
  colorPriceDelta?: Record<string, number>;
  /** Limit sizes included so the catalog stays varied and concise. */
  sizes?: string[];
  /** Force all variants out of stock. */
  forceOutOfStock?: boolean;
};

const CATEGORIES = [
  { name: "Sneakers", slug: "sneakers", imageUrl: "/images/categories/sneakers.svg", sortOrder: 1, description: "Everyday runners, court lows and knit sneakers." },
  { name: "Formal", slug: "formal", imageUrl: "/images/categories/formal.svg", sortOrder: 2, description: "Classic oxfords, derbies and dress shoes." },
  { name: "Sandals", slug: "sandals", imageUrl: "/images/categories/sandals.svg", sortOrder: 3, description: "Slides, flat sandals and warm-weather styles." },
  { name: "Loafers", slug: "loafers", imageUrl: "/images/categories/loafers.svg", sortOrder: 4, description: "Slip-on penny and tassel loafers." },
  { name: "Boots", slug: "boots", imageUrl: "/images/categories/boots.svg", sortOrder: 5, description: "Chelsea, ankle and knee-high boots." },
  { name: "Heels", slug: "heels", imageUrl: "/images/categories/heels.svg", sortOrder: 6, description: "Block heels, slingbacks and strappy sandals." },
  { name: "Flats", slug: "flats", imageUrl: "/images/categories/flats.svg", sortOrder: 7, description: "Ballet, loafer and pointed-toe flats." },
  { name: "Slippers", slug: "slippers", imageUrl: "/images/categories/slippers.svg", sortOrder: 8, description: "Indoor house slippers and soft mules." },
  { name: "Sports", slug: "sports", imageUrl: "/images/categories/sports.svg", sortOrder: 9, description: "Court shoes and studio trainers." },
  { name: "School Shoes", slug: "school-shoes", imageUrl: "/images/categories/school-shoes.svg", sortOrder: 10, description: "Durable everyday school footwear." },
  { name: "Socks", slug: "socks", imageUrl: "/images/categories/socks.svg", sortOrder: 11, description: "Breathable cotton-rich crew socks." },
  { name: "Bags", slug: "bags", imageUrl: "/images/categories/bags.svg", sortOrder: 12, description: "Structured weekenders and carryalls." },
];

// Ordered oldest -> newest so the last 8 (shown on the home page) span 8 categories.
const SAMPLE_SPECS: SampleSpec[] = [
  // Draft sample (visible in admin only)
  { slug: "apex-monk-strap", status: "DRAFT", sizes: ["40", "41", "42", "43", "44"] },
  // Out-of-stock sample
  { slug: "apex-tall-boot", sizes: ["36", "37", "38", "39", "40"], forceOutOfStock: true },

  // Earlier batch
  { slug: "apex-jr-sneaker-low", sizes: ["28", "29", "30", "31", "32", "33"] },
  { slug: "apex-jr-sandal", sizes: ["28", "29", "30", "31", "32", "33"] },
  { slug: "apex-jr-school-loafer", sizes: ["28", "29", "30", "31", "32", "33", "34"] },
  { slug: "apex-house-slipper", sizes: ["40", "41", "42", "43", "44"] },
  { slug: "apex-soft-slipper", discountType: "FIXED", discountValue: 300, sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-essential-socks", discountType: "PERCENT", discountValue: 20 },
  { slug: "apex-derby-suede", discountType: "PERCENT", discountValue: 15, sizes: ["40", "41", "42", "43", "44"] },
  { slug: "apex-penny-loafer", sizes: ["40", "41", "42", "43", "44"] },
  { slug: "apex-slide-sandal", discountType: "FIXED", discountValue: 500, sizes: ["40", "41", "42", "43", "44"] },
  { slug: "apex-strap-heel", discountType: "FIXED", discountValue: 1000, sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-ballet-flat", sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-studio-trainer", discountType: "FIXED", discountValue: 800, sizes: ["36", "37", "38", "39", "40", "41"] },
  { slug: "apex-chelsea-w", discountType: "PERCENT", discountValue: 20, sizes: ["36", "37", "38", "39", "40", "41"] },
  { slug: "apex-vertex-sneaker", discountType: "FIXED", discountValue: 1000, sizes: ["36", "37", "38", "39", "40", "41"] },

  // Last 8 products (newest on homepage — 8 distinct categories)
  { slug: "apex-weekender-bag", colorPriceDelta: { Tan: 500 } },
  { slug: "apex-court-sport", discountType: "PERCENT", discountValue: 20, sizes: ["40", "41", "42", "43", "44", "45"] },
  { slug: "apex-slingback-flat", discountType: "PERCENT", discountValue: 10, sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-block-heel", discountType: "PERCENT", discountValue: 15, sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-flat-sandal", discountType: "PERCENT", discountValue: 20, sizes: ["36", "37", "38", "39", "40"] },
  { slug: "apex-tassel-loafer", discountType: "PERCENT", discountValue: 15, sizes: ["40", "41", "42", "43", "44"], colorPriceDelta: { Oxblood: 400 } },
  { slug: "apex-chelsea-boot", discountType: "FIXED", discountValue: 1500, sizes: ["40", "41", "42", "43", "44", "45"] },
  { slug: "apex-runner-01", discountType: "PERCENT", discountValue: 20, sizes: ["39", "40", "41", "42", "43", "44"], colorPriceDelta: { White: 300 } },
];

function roundTo10(value: number) {
  return Math.round(value / 10) * 10;
}

async function main() {
  const catalogPath = path.join(process.cwd(), "src", "data", "products.json");
  const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8")) as JsonProduct[];
  const bySlug = new Map(catalog.map((p) => [p.slug, p]));

  // Upsert categories (preserving existing rows & avoiding unexpected overwrites).
  const categoryIdByName = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const row = await prisma.category.upsert({
      where: { slug: cat.slug },
      create: {
        name: cat.name,
        slug: cat.slug,
        imageUrl: cat.imageUrl,
        sortOrder: cat.sortOrder,
        isVisible: true,
        description: cat.description,
      },
      update: {},
    });
    categoryIdByName.set(cat.name, row.id);
  }

  let createdProducts = 0;
  let skippedProducts = 0;
  let createdVariants = 0;
  let createdImages = 0;

  for (const spec of SAMPLE_SPECS) {
    const src = bySlug.get(spec.slug);
    if (!src) {
      throw new Error(`Product slug not found in src/data/products.json: ${spec.slug}`);
    }

    const existing = await prisma.product.findUnique({ where: { slug: src.slug } });
    if (existing) {
      console.log(`SKIP (already exists): ${src.slug}`);
      skippedProducts++;
      continue;
    }

    const categoryId = categoryIdByName.get(src.category);
    if (!categoryId) {
      throw new Error(`Category not configured for product ${src.slug}: ${src.category}`);
    }

    // Verify all referenced images exist on disk before inserting.
    for (const img of src.images) {
      const diskPath = path.join(process.cwd(), "public", img.src.replace(/^\/+/, ""));
      if (!fs.existsSync(diskPath)) {
        throw new Error(`Missing image asset for ${src.slug}: ${diskPath}`);
      }
    }

    const firstImageByColor = new Map<string, string>();
    for (const img of src.images) {
      if (!firstImageByColor.has(img.color)) {
        firstImageByColor.set(img.color, img.src);
      }
    }

    const filteredVariants = spec.sizes
      ? src.variants.filter((v) => spec.sizes!.includes(v.size))
      : src.variants;

    const costPrice = roundTo10(src.price * 0.55);
    const descriptionHtml = `<p>${src.description}</p><p><strong>Audience:</strong> ${src.gender} · <strong>Fit:</strong> ${src.fit} · <strong>Season:</strong> ${src.season}.</p>`;

    const product = await prisma.product.create({
      data: {
        name: src.title,
        slug: src.slug,
        categoryId,
        description: descriptionHtml,
        basePrice: src.price,
        costPrice,
        discountType: spec.discountType ?? null,
        discountValue: spec.discountValue ?? null,
        status: spec.status ?? "PUBLISHED",
        images: {
          create: src.images.map((img, idx) => ({
            url: img.src,
            sortOrder: idx,
            isMain: idx === 0,
          })),
        },
        variants: {
          create: filteredVariants.map((v) => {
            const delta = spec.colorPriceDelta?.[v.color] ?? 0;
            const variantPrice = delta ? src.price + delta : null;
            const variantCost = delta ? roundTo10((src.price + delta) * 0.55) : null;
            const stock = spec.forceOutOfStock ? 0 : v.stock;
            return {
              color: v.color,
              size: v.size,
              price: variantPrice,
              costPrice: variantCost,
              imageUrl: firstImageByColor.get(v.color) ?? src.images[0]?.src ?? null,
              stock,
              sku: v.sku,
              isActive: true,
            };
          }),
        },
      },
      include: { _count: { select: { variants: true, images: true } } },
    });

    createdProducts++;
    createdVariants += product._count.variants;
    createdImages += product._count.images;
    console.log(
      `CREATED [${product.status}] ${product.name} (${src.category}) — ${product._count.variants} variants, ${product._count.images} images`
    );
  }

  console.log(
    `\nDone. Created ${createdProducts} products (${createdVariants} variants, ${createdImages} images). Skipped ${skippedProducts} existing.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

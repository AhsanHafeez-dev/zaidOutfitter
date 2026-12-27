import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@apexshoes.pk").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "change-me";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    create: { email: adminEmail, passwordHash },
    update: { passwordHash },
  });

  await prisma.settings.upsert({
    where: { id: "default" },
    create: { id: "default", nayapayNumber: "0317-0002289", accountTitle: "Apex Shoes", codSurcharge: 300, homeCity: "Karachi" },
    update: {},
  });

  const categories = [
    { name: "Sneakers", imageUrl: "/images/categories/sneakers.svg", sortOrder: 1 },
    { name: "Formal", imageUrl: "/images/categories/formal.svg", sortOrder: 2 },
    { name: "Sandals", imageUrl: "/images/categories/sandals.svg", sortOrder: 3 },
  ];

  for (const c of categories) {
    await prisma.category.upsert({
      where: { slug: slugify(c.name) },
      create: { name: c.name, slug: slugify(c.name), imageUrl: c.imageUrl, sortOrder: c.sortOrder, isVisible: true, description: `${c.name} collection` },
      update: { name: c.name, imageUrl: c.imageUrl, sortOrder: c.sortOrder, isVisible: true },
    });
  }

  const sneaker = await prisma.category.findUniqueOrThrow({ where: { slug: "sneakers" } });
  const formal = await prisma.category.findUniqueOrThrow({ where: { slug: "formal" } });

  const existing = await prisma.product.count();
  if (existing === 0) {
    const p1 = await prisma.product.create({
      data: {
        name: "Apex Runner",
        slug: "apex-runner",
        categoryId: sneaker.id,
        description: "<p>Lightweight everyday sneaker built for comfort.</p>",
        basePrice: 6500,
        costPrice: 3800,
        status: "PUBLISHED",
        images: { create: [{ url: "/images/products/apex-runner-01/black-1.svg", sortOrder: 0, isMain: true }, { url: "/images/products/apex-runner-01/black-2.svg", sortOrder: 1, isMain: false }] },
        variants: {
          create: [
            { color: "Black", size: "40", price: null, costPrice: null, stock: 10, sku: "APX-RUN-BLK-40", isActive: true, imageUrl: "/images/products/apex-runner-01/black-1.svg" },
            { color: "Black", size: "41", price: null, costPrice: null, stock: 8, sku: "APX-RUN-BLK-41", isActive: true, imageUrl: "/images/products/apex-runner-01/black-1.svg" },
            { color: "White", size: "40", price: 7000, costPrice: null, stock: 5, sku: "APX-RUN-WHT-40", isActive: true, imageUrl: "/images/products/apex-runner-01/white-1.svg" },
          ],
        },
      },
    });

    const p2 = await prisma.product.create({
      data: {
        name: "Apex Oxford",
        slug: "apex-oxford",
        categoryId: formal.id,
        description: "<p>Classic formal shoe with a clean profile.</p>",
        basePrice: 8500,
        costPrice: 5000,
        discountType: "PERCENT",
        discountValue: 10,
        status: "PUBLISHED",
        images: { create: [{ url: "/images/products/apex-formal-oxford/espresso-1.svg", sortOrder: 0, isMain: true }] },
        variants: {
          create: [
            { color: "Brown", size: "40", price: null, costPrice: null, stock: 6, sku: "APX-OXF-BRN-40", isActive: true, imageUrl: "/images/products/apex-formal-oxford/espresso-1.svg" },
            { color: "Brown", size: "41", price: null, costPrice: null, stock: 0, sku: "APX-OXF-BRN-41", isActive: true, imageUrl: "/images/products/apex-formal-oxford/espresso-1.svg" },
          ],
        },
      },
    });

    await prisma.coupon.create({
      data: { productId: p1.id, code: "APEX10", type: "PERCENT", value: 10, usageLimit: 100, isActive: true },
    });

    // Sample delivered order for dashboard sanity.
    const order = await prisma.order.create({
      data: {
        trackingNumber: "APX-SEED-0001",
        customerName: "Seed Customer",
        phone: "03001234567",
        email: "seed@example.com",
        city: "Karachi",
        address: "House 1",
        street: "Main Street",
        landmark: "",
        paymentMethod: "COD",
        paymentStatus: "PAID",
        status: "DELIVERED",
        subtotal: 6500,
        productDiscount: 0,
        couponDiscount: 0,
        codSurcharge: 0,
        total: 6500,
        items: {
          create: [{
            productId: p1.id,
            variantId: (await prisma.variant.findFirstOrThrow({ where: { sku: "APX-RUN-BLK-40" } })).id,
            categoryId: sneaker.id,
            productName: "Apex Runner",
            categoryName: "Sneakers",
            color: "Black",
            size: "40",
            imageUrl: "/images/products/apex-runner-01/black-1.svg",
            unitPrice: 6500,
            unitDiscount: 0,
            unitCost: 3800,
            quantity: 1,
            lineTotal: 6500,
          }],
        },
        statusHistory: {
          create: [
            { status: "PENDING", note: "Seed order placed.", changedBy: "system" },
            { status: "DELIVERED", note: "Seed delivered.", changedBy: "system" },
          ],
        },
      },
    });
    void p2; void order;
  }

  console.log("Seed complete. Admin:", adminEmail);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });

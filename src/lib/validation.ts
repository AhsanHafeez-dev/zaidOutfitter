import { z } from "zod";
import { isValidPkPhone, normalizePhone } from "./format";

export const PAKISTAN_CITIES = [
  "Karachi","Lahore","Islamabad","Rawalpindi","Faisalabad","Multan","Peshawar","Quetta","Sialkot","Gujranwala","Hyderabad","Sukkur","Bahawalpur","Sargodha","Abbottabad","Mardan"
] as const;

export const phoneSchema = z
  .string()
  .trim()
  .transform(normalizePhone)
  .refine(isValidPkPhone, "Enter a valid Pakistani mobile number (03XX-XXXXXXX)");

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(80),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")).transform((v) => v || undefined),
  city: z.string().trim().min(2, "City is required").max(60),
  address: z.string().trim().min(1, "Home address is required").max(200),
  street: z.string().trim().min(1, "Street is required").max(200),
  landmark: z.string().trim().max(200).optional().or(z.literal("")).transform((v) => v || ""),
  paymentMethod: z.enum(["NAYAPAY", "COD"]),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")).transform((v) => v?.trim().toUpperCase() || ""),
  transactionId: z.string().trim().max(80).optional().or(z.literal("")).transform((v) => v || undefined),
  items: z.array(z.object({
    productId: z.string().min(1),
    variantId: z.string().min(1),
    quantity: z.coerce.number().int().min(1).max(20),
  })).min(1, "Your cart is empty"),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const cartQuoteSchema = z.object({
  items: z.array(z.object({
    productId: z.string().min(1),
    variantId: z.string().min(1),
    quantity: z.coerce.number().int().min(1).max(20),
  })).default([]),
  couponCode: z.string().trim().max(40).optional().or(z.literal("")).transform((v) => v?.trim().toUpperCase() || ""),
  city: z.string().optional().default(""),
  paymentMethod: z.enum(["NAYAPAY", "COD"]).optional().default("COD"),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(500).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  isVisible: z.boolean().optional().default(true),
});

export const productSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().min(2).max(120).optional(),
  categoryId: z.string().min(1),
  description: z.string().trim().max(8000).optional().default(""),
  basePrice: z.coerce.number().int().min(0),
  costPrice: z.coerce.number().int().min(0).optional().default(0),
  discountType: z.enum(["PERCENT", "FIXED"]).nullable().optional(),
  discountValue: z.coerce.number().int().min(0).nullable().optional(),
  discountStart: z.string().optional().nullable(),
  discountEnd: z.string().optional().nullable(),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().default("DRAFT"),
});

export const variantSchema = z.object({
  id: z.string().optional(),
  color: z.string().trim().max(40).optional().default(""),
  size: z.string().trim().max(40).optional().default(""),
  price: z.coerce.number().int().min(0).nullable().optional(),
  costPrice: z.coerce.number().int().min(0).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
  stock: z.coerce.number().int().min(0).default(0),
  sku: z.string().trim().min(1).max(80),
  isActive: z.boolean().optional().default(true),
});

export const couponSchema = z.object({
  productId: z.string().min(1),
  code: z.string().trim().min(3).max(40).transform((v) => v.toUpperCase()).optional(),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.coerce.number().int().min(1),
  startsAt: z.string().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  usageLimit: z.coerce.number().int().min(1).max(100000).default(1),
  isActive: z.boolean().optional().default(true),
});

export const settingsSchema = z.object({
  nayapayNumber: z.string().trim().min(5).max(40),
  accountTitle: z.string().trim().min(2).max(80),
  codSurcharge: z.coerce.number().int().min(0).max(100000),
  homeCity: z.string().trim().min(2).max(60),
});

export function zodError(error: z.ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fields[key]) fields[key] = issue.message;
  }
  return {
    error: {
      code: "VALIDATION_ERROR",
      message: "Please correct the highlighted fields.",
      fields,
    },
  };
}

import { describe, expect, it } from "vitest";
import { checkoutSchema, cartQuoteSchema } from "@/lib/validation";

describe("validation", () => {
  it("accepts a valid checkout payload", () => {
    const r = checkoutSchema.safeParse({
      fullName: "Ali Khan",
      phone: "03001234567",
      email: "",
      city: "Lahore",
      address: "House 1",
      street: "Main Street",
      landmark: "",
      paymentMethod: "COD",
      couponCode: "",
      transactionId: "",
      items: [{ productId: "p1", variantId: "v1", quantity: 1 }],
    });
    expect(r.success).toBe(true);
  });

  it("rejects invalid phone", () => {
    const r = checkoutSchema.safeParse({
      fullName: "Ali Khan",
      phone: "123",
      city: "Lahore",
      address: "House 1",
      street: "Main Street",
      paymentMethod: "COD",
      items: [{ productId: "p1", variantId: "v1", quantity: 1 }],
    });
    expect(r.success).toBe(false);
  });

  it("parses cart quote defaults", () => {
    const r = cartQuoteSchema.parse({ items: [], couponCode: " abc ", city: "Karachi", paymentMethod: "COD" });
    expect(r.couponCode).toBe("ABC");
  });
});

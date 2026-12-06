import { describe, expect, it } from "vitest";
import {
  loginSchema,
  categorySchema,
  productCreateSchema,
  variantSchema,
  quoteSchema,
} from "./schemas";

describe("loginSchema", () => {
  it("accepts valid credentials", () => {
    const r = loginSchema.safeParse({
      email: "admin@printit.com",
      password: "password1",
    });
    expect(r.success).toBe(true);
  });

  it("rejects empty email and short password", () => {
    const r = loginSchema.safeParse({ email: "", password: "123" });
    expect(r.success).toBe(false);
  });
});

describe("categorySchema", () => {
  it("accepts valid slug", () => {
    const r = categorySchema.safeParse({
      name: "قطع",
      slug: "parts-3d",
    });
    expect(r.success).toBe(true);
  });

  it("rejects uppercase slug", () => {
    const r = categorySchema.safeParse({ name: "x", slug: "Parts" });
    expect(r.success).toBe(false);
  });
});

describe("productCreateSchema", () => {
  it("requires title and description", () => {
    expect(
      productCreateSchema.safeParse({ title: "", description: "" }).success
    ).toBe(false);
    expect(
      productCreateSchema.safeParse({
        title: "Gear",
        description: "A gear",
      }).success
    ).toBe(true);
  });
});

describe("variantSchema", () => {
  it("requires stock when IN_STOCK", () => {
    const r = variantSchema.safeParse({
      sku: "SKU-1",
      material: "PLA",
      color: "Black",
      price: "10",
      fulfillmentMode: "IN_STOCK",
      stockQuantity: "-1",
    });
    expect(r.success).toBe(false);
  });

  it("accepts MADE_TO_ORDER with days", () => {
    const r = variantSchema.safeParse({
      sku: "SKU-2",
      material: "TPU",
      color: "Green",
      price: "25.5",
      fulfillmentMode: "MADE_TO_ORDER",
      estimatedProductionDays: "3",
    });
    expect(r.success).toBe(true);
  });
});

describe("quoteSchema", () => {
  it("accepts valid quote", () => {
    const r = quoteSchema.safeParse({
      quantity: 2,
      material: "PLA",
      unitPrice: "100",
      estimatedProductionDays: 5,
    });
    expect(r.success).toBe(true);
  });

  it("rejects zero quantity", () => {
    const r = quoteSchema.safeParse({
      quantity: 0,
      material: "PLA",
      unitPrice: "10",
      estimatedProductionDays: 1,
    });
    expect(r.success).toBe(false);
  });
});

import { api, resolveAssetUrl } from "./client";
import type {
  AdminProductList,
  Category,
  CategoryList,
  Pagination,
  Product,
  ProductVariant,
} from "@/types/api";
import { toPriceString } from "@/lib/format";

function normalizePagination(pagination?: Partial<Pagination>): Pagination {
  return {
    page: Number(pagination?.page ?? 1),
    limit: Number(pagination?.limit ?? 20),
    // AdminProductList.total is a decimal string ("2.00") on the live API.
    total: Number(pagination?.total ?? 0),
  };
}

function normalizeVariant(variant: ProductVariant): ProductVariant {
  const price =
    typeof variant.price === "string"
      ? variant.price
      : variant.priceMinor != null
        ? (variant.priceMinor / 100).toFixed(2)
        : "0.00";
  return { ...variant, price };
}

function normalizeProduct(product: Product): Product {
  const startingPrice =
    product.startingPrice ??
    (product.startingPriceMinor != null
      ? (product.startingPriceMinor / 100).toFixed(2)
      : undefined);
  return {
    ...product,
    images: (product.images ?? []).map((image) => ({
      ...image,
      url: resolveAssetUrl(image.url),
    })),
    variants: (product.variants ?? []).map(normalizeVariant),
    startingPrice,
  };
}

function normalizeProductList(data: AdminProductList): AdminProductList {
  return {
    data: (data.data ?? []).map(normalizeProduct),
    pagination: normalizePagination(data.pagination),
  };
}

export async function listCategories(): Promise<Category[]> {
  const { data } = await api.get<CategoryList>("/admin/categories");
  return data.data;
}

export async function createCategory(body: {
  name: string;
  slug: string;
  isActive?: boolean;
}): Promise<Category> {
  const { data } = await api.post<Category>("/admin/categories", body);
  return data;
}

export async function patchCategory(
  id: string,
  body: { name?: string; slug?: string; isActive?: boolean }
): Promise<Category> {
  const { data } = await api.patch<Category>(`/admin/categories/${id}`, body);
  return data;
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/admin/categories/${id}`);
}

export async function listProducts(params?: {
  page?: number;
  limit?: number;
}): Promise<AdminProductList> {
  const { data } = await api.get<AdminProductList>("/admin/products", {
    params: {
      page: Math.max(1, params?.page ?? 1),
      // The API rejects limit > 100 (400). Clamp for analytics screens that
      // ask for everything at once.
      limit: Math.min(100, Math.max(1, params?.limit ?? 20)),
    },
  });
  return normalizeProductList(data);
}

export async function getProduct(id: string): Promise<Product> {
  const { data } = await api.get<Product>(`/admin/products/${id}`);
  return normalizeProduct(data);
}

export async function createProduct(body: {
  categoryId?: string | null;
  title: string;
  description: string;
}): Promise<Product> {
  const { data } = await api.post<Product>("/admin/products", body);
  return normalizeProduct(data);
}

export async function patchProduct(
  id: string,
  body: {
    categoryId?: string | null;
    title?: string;
    description?: string;
    isActive?: boolean;
  }
): Promise<Product> {
  const { data } = await api.patch<Product>(`/admin/products/${id}`, body);
  return normalizeProduct(data);
}

export async function createVariant(
  id: string,
  body: {
    sku: string;
    material: string;
    color: string;
    /** Accept number or string; sent as "150.00" */
    price: string | number;
    isActive?: boolean;
    fulfillmentMode: "IN_STOCK" | "MADE_TO_ORDER" | string;
    stockQuantity?: number;
    estimatedProductionDays?: number | null;
    unitCost?: string | number | null;
  }
) {
  const payload = {
    sku: body.sku,
    material: body.material,
    color: body.color,
    price: toPriceString(body.price),
    isActive: body.isActive,
    fulfillmentMode: body.fulfillmentMode,
    stockQuantity: body.stockQuantity ?? 0,
    estimatedProductionDays: body.estimatedProductionDays ?? null,
    unitCost:
      body.unitCost === undefined || body.unitCost === null
        ? null
        : toPriceString(body.unitCost),
  };
  const { data } = await api.post(`/admin/products/${id}/variants`, payload);
  return data;
}

export async function patchVariant(
  id: string,
  body: {
    sku?: string;
    material?: string;
    color?: string;
    price?: string | number;
    isActive?: boolean;
    fulfillmentMode?: string;
    stockQuantity?: number;
    estimatedProductionDays?: number | null;
    unitCost?: string | number | null;
  }
) {
  const payload: Record<string, unknown> = { ...body };
  if (body.price !== undefined) payload.price = toPriceString(body.price);
  if (body.unitCost !== undefined && body.unitCost !== null) {
    payload.unitCost = toPriceString(body.unitCost);
  }
  const { data } = await api.patch(`/admin/variants/${id}`, payload);
  return data;
}

export async function deleteVariant(id: string): Promise<void> {
  await api.delete(`/admin/variants/${id}`);
}

export async function uploadProductImage(id: string, file: File, altText = "") {
  const form = new FormData();
  form.append("image", file);
  if (altText) form.append("altText", altText);
  const { data } = await api.post(`/admin/products/${id}/images`, form);
  return data;
}

export async function removeProductImage(id: string, imageId: string) {
  await api.delete(`/admin/products/${id}/images/${imageId}`);
}

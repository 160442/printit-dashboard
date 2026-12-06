/**
 * Central query-key factory. Every `useQuery` and every `invalidateQueries`
 * goes through here so keys can never drift apart.
 *
 * `*All` keys are prefixes: invalidating one refreshes every page/filter of
 * that list (a key like ["admin-requests", 1, "all"] would only match page 1).
 */
export const queryKeys = {
  categories: ["admin-categories"] as const,

  productsAll: ["admin-products"] as const,
  products: (params?: { page?: number; limit?: number }) =>
    ["admin-products", "list", params?.page ?? 1, params?.limit ?? 20] as const,
  product: (id: string) => ["admin-product", id] as const,

  ordersAll: ["admin-orders"] as const,
  orders: (params?: { page?: number; status?: string }) =>
    ["admin-orders", "list", params?.page ?? 1, params?.status ?? "all"] as const,
  order: (id: string) => ["admin-order", id] as const,

  requestsAll: ["admin-requests"] as const,
  requests: (params?: { page?: number; status?: string }) =>
    ["admin-requests", "list", params?.page ?? 1, params?.status ?? "all"] as const,
  request: (id: string) => ["admin-request", id] as const,

  users: (params?: { page?: number; role?: string }) =>
    ["admin-users", params?.page ?? 1, params?.role ?? "all"] as const,

  /** Overview-page snapshots (latest 100 records of each kind). */
  analytics: (kind: "products" | "orders" | "requests") =>
    [`admin-${kind}`, "analytics"] as const,
} as const;

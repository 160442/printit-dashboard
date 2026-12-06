import { describe, expect, it } from "vitest";
import { queryKeys } from "./queryKeys";

describe("queryKeys", () => {
  it("list keys start with their *All prefix, so one invalidation refreshes every page/filter", () => {
    expect(queryKeys.requests({ page: 3, status: "QUOTED" }).slice(0, 1)).toEqual([
      ...queryKeys.requestsAll,
    ]);
    expect(queryKeys.orders({ page: 2 }).slice(0, 1)).toEqual([...queryKeys.ordersAll]);
    expect(queryKeys.products({ page: 2 }).slice(0, 1)).toEqual([...queryKeys.productsAll]);
  });

  it("analytics snapshots sit under the same prefix", () => {
    expect(queryKeys.analytics("orders")[0]).toBe(queryKeys.ordersAll[0]);
  });

  it("detail keys are per id", () => {
    expect(queryKeys.order("a")).not.toEqual(queryKeys.order("b"));
  });
});

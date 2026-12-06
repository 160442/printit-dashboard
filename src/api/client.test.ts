import { describe, expect, it } from "vitest";
import {
  getApiErrorMessage,
  getApiErrorStatus,
  resolveAssetUrl,
  resolveProtectedUrl,
} from "./client";

const httpError = (status: number, data?: unknown) => ({
  response: { status, data },
});

describe("getApiErrorMessage", () => {
  it("never shows the raw Express 'Cannot DELETE' text", () => {
    const msg = getApiErrorMessage(
      httpError(404, { error: { message: "Cannot DELETE /api/v1/admin/categories/1" } })
    );
    expect(msg).not.toMatch(/Cannot/);
    expect(msg).toBe("العنصر غير موجود.");
  });

  it("prefers the structured API message", () => {
    expect(
      getApiErrorMessage(httpError(409, { error: { message: "SKU already exists" } }))
    ).toBe("SKU already exists");
  });

  it("maps 405 and network failures to Arabic text", () => {
    expect(getApiErrorMessage(httpError(405))).toBe(
      "هذه العملية غير مدعومة من الخادم."
    );
    expect(getApiErrorMessage({ code: "ERR_NETWORK" })).toMatch(/الاتصال/);
  });

  it("exposes the HTTP status", () => {
    expect(getApiErrorStatus(httpError(409))).toBe(409);
    expect(getApiErrorStatus(new Error("x"))).toBeUndefined();
  });
});

describe("media urls", () => {
  it("turns absolute Render media urls into same-origin paths", () => {
    expect(resolveAssetUrl("https://x.onrender.com/media/a.png")).toBe("/media/a.png");
  });

  it("keeps request photos on /api/v1 so the session cookie is sent", () => {
    expect(resolveProtectedUrl("/custom-requests/1/photos/2")).toBe(
      "/api/v1/custom-requests/1/photos/2"
    );
  });
});

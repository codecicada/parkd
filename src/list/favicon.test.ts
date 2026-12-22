import { describe, expect, it } from "vitest";
import { faviconUrl } from "./favicon";

describe("faviconUrl", () => {
  it("asks Chrome's icon cache for the page at 16px, keeping the page URL whole", () => {
    expect(faviconUrl("https://a.test/x?y=1&z=2", "chrome-extension://id/_favicon/")).toBe(
      "chrome-extension://id/_favicon/?pageUrl=https%3A%2F%2Fa.test%2Fx%3Fy%3D1%26z%3D2&size=16",
    );
  });
});

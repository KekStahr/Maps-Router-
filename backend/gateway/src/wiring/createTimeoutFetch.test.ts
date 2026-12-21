import { describe, expect, it } from "vitest";
import { createTimeoutFetch } from "./createTimeoutFetch";

describe("createTimeoutFetch", () => {
  it("bricht hängende Anfragen mit TimeoutError ab", async () => {
    const hanging: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => reject(init.signal?.reason));
      });
    await expect(createTimeoutFetch(10, hanging)("http://x")).rejects.toMatchObject({ name: "TimeoutError" });
  });
});

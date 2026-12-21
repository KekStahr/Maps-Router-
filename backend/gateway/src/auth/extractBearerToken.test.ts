import { describe, expect, it } from "vitest";
import { extractBearerToken } from "./extractBearerToken";

describe("extractBearerToken", () => {
  it("holt das Token", () => {
    expect(extractBearerToken("Bearer abc.def.ghi")).toBe("abc.def.ghi");
    expect(extractBearerToken("bearer abc")).toBe("abc");
  });
  it("gibt undefined bei fehlendem oder falschem Header", () => {
    expect(extractBearerToken(undefined)).toBeUndefined();
    expect(extractBearerToken("")).toBeUndefined();
    expect(extractBearerToken("Basic abc")).toBeUndefined();
    expect(extractBearerToken("Bearer")).toBeUndefined();
    expect(extractBearerToken("Bearer a b")).toBeUndefined();
  });
});

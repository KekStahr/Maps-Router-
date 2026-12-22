import { GatewayError } from "@maps/backend-client";
import { describe, expect, it } from "vitest";
import { errorText } from "./errorText";

describe("errorText", () => {
  it("zeigt die deutsche Meldung des Gateways", () => {
    expect(errorText(new GatewayError(403, "Dein Konto ist gesperrt."))).toBe("Dein Konto ist gesperrt.");
  });
  it("hat eine einfache Meldung für alles andere", () => {
    expect(errorText(new Error("boom"))).toBe("Das hat nicht geklappt. Bitte nochmal versuchen.");
    expect(errorText({ code: "42501" })).toContain("nicht erlaubt");
  });
});

import { describe, expect, it } from "vitest";
import { decideAuthScreen } from "./decideAuthScreen";

describe("decideAuthScreen", () => {
  it("wartet, bis die gespeicherte Anmeldung gelesen ist", () => {
    expect(decideAuthScreen({ sessionLoaded: false, hasSession: false, profile: "loading" })).toBe("checking");
  });
  it("zeigt ohne Sitzung die Anmeldung", () => {
    expect(decideAuthScreen({ sessionLoaded: true, hasSession: false, profile: "loading" })).toBe("login");
  });
  it("lässt Techniker hinein", () => {
    expect(decideAuthScreen({ sessionLoaded: true, hasSession: true, profile: { role: "techniker" } })).toBe("ready");
  });
  it("weist Verwaltung ab", () => {
    expect(decideAuthScreen({ sessionLoaded: true, hasSession: true, profile: { role: "verwaltung" } })).toBe("wrong-role");
  });
  it("meldet fehlendes Profil und Ladefehler getrennt", () => {
    expect(decideAuthScreen({ sessionLoaded: true, hasSession: true, profile: "none" })).toBe("no-company");
    expect(decideAuthScreen({ sessionLoaded: true, hasSession: true, profile: "error" })).toBe("profile-error");
  });
});

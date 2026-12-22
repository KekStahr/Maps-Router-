import { describe, expect, it } from "vitest";
import { cleanNote, deviceLabel, formatWindow, telUrl } from "./text";

describe("telUrl", () => {
  it("entfernt Leerzeichen und Zeichen, behält das Plus", () => {
    expect(telUrl("+49 221 123-45")).toBe("tel:+4922112345");
    expect(telUrl("0221/123 45")).toBe("tel:022112345");
  });
  it("gibt ohne Ziffern nichts zurück", () => {
    expect(telUrl("")).toBeUndefined();
    expect(telUrl(null)).toBeUndefined();
    expect(telUrl("abc")).toBeUndefined();
  });
});

describe("cleanNote", () => {
  it("macht leere Notizen zu undefined und kürzt Leerraum", () => {
    expect(cleanNote("   ")).toBeUndefined();
    expect(cleanNote("  Kunde nicht da ")).toBe("Kunde nicht da");
  });
  it("kürzt auf 500 Zeichen", () => {
    expect(cleanNote("a".repeat(600))).toHaveLength(500);
  });
});

describe("deviceLabel", () => {
  it("übersetzt Geräte ins Deutsche", () => {
    expect(deviceLabel("spuelmaschine")).toBe("Spülmaschine");
    expect(deviceLabel(undefined)).toBeUndefined();
  });
});

describe("formatWindow", () => {
  const at = (h: number, m = 0) => new Date(2026, 0, 5, h, m).toISOString();
  it("zeigt von-bis, nur von, nur bis", () => {
    expect(formatWindow(at(14), at(16, 30))).toBe("14:00–16:30 Uhr");
    expect(formatWindow(at(9, 5), undefined)).toBe("ab 09:05 Uhr");
    expect(formatWindow(undefined, at(12))).toBe("bis 12:00 Uhr");
  });
  it("gibt ohne Termin nichts zurück", () => {
    expect(formatWindow(undefined, undefined)).toBeUndefined();
  });
});

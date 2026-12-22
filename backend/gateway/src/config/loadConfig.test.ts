import { describe, expect, it } from "vitest";
import { loadConfig } from "./loadConfig";

const geoapify = {
  SUPABASE_URL: "https://abc.supabase.co/",
  GEOAPIFY_API_KEY: "geheim",
};
const selfhosted = {
  SUPABASE_URL: "https://abc.supabase.co",
  ROUTING_PROVIDER: "selfhosted",
  VALHALLA_URL: "http://valhalla:8002",
  VROOM_URL: "http://vroom:3000",
  PHOTON_URL: "http://photon:2322",
};

describe("loadConfig", () => {
  it("nimmt Geoapify als Standard, entfernt Schrägstriche, setzt Standard-Port", () => {
    const config = loadConfig(geoapify);
    expect(config.routingProvider).toBe("geoapify");
    expect(config.supabaseUrl).toBe("https://abc.supabase.co");
    expect(config.port).toBe(10000);
    expect(config.valhallaUrl).toBeUndefined();
  });

  it("verlangt bei Geoapify den Schlüssel, aber nicht Valhalla/VROOM", () => {
    expect(() => loadConfig({ SUPABASE_URL: geoapify.SUPABASE_URL })).toThrow(/GEOAPIFY_API_KEY/);
  });

  it("verlangt bei selfhosted Valhalla und VROOM", () => {
    expect(loadConfig(selfhosted).vroomUrl).toBe("http://vroom:3000");
    const { VROOM_URL: _ignored, ...without } = selfhosted;
    expect(() => loadConfig(without)).toThrow(/VROOM_URL/);
  });

  it("ergänzt http:// bei host:port von Render", () => {
    const config = loadConfig({ ...selfhosted, VALHALLA_URL: "valhalla-ab12:8002" });
    expect(config.valhallaUrl).toBe("http://valhalla-ab12:8002");
  });

  it("verlangt bei selfhosted einen Geocoder", () => {
    const { PHOTON_URL: _ignored, ...without } = selfhosted;
    expect(() => loadConfig(without)).toThrow(/PHOTON_URL/);
  });

  it("nimmt PORT aus der Umgebung und lehnt unbekannten Provider ab", () => {
    expect(loadConfig({ ...geoapify, PORT: "8080" }).port).toBe(8080);
    expect(() => loadConfig({ ...geoapify, ROUTING_PROVIDER: "google" })).toThrow(/ROUTING_PROVIDER/);
  });

  it("liest mehrere Web-Adressen, Standard ist keine", () => {
    expect(loadConfig(geoapify).webOrigins).toEqual([]);
    const config = loadConfig({ ...geoapify, WEB_ORIGINS: "https://a.example/, http://localhost:5173" });
    expect(config.webOrigins).toEqual(["https://a.example", "http://localhost:5173"]);
    expect(() => loadConfig({ ...geoapify, WEB_ORIGINS: "a.example" })).toThrow(/WEB_ORIGINS/);
  });

  it("meldet Fehler ohne Werte (keine Schlüssel im Log)", () => {
    try {
      loadConfig({ ...geoapify, SUPABASE_URL: "kaputt" });
      expect.unreachable();
    } catch (error) {
      expect(String(error)).toContain("SUPABASE_URL");
      expect(String(error)).not.toContain("geheim");
    }
  });
});

import { expect, it } from "vitest";
import { setup } from "./testApp";

const preflight = (origin: string) => ({
  method: "OPTIONS",
  headers: { Origin: origin, "Access-Control-Request-Method": "POST" },
});

it("erlaubt der Verwaltung den Preflight ohne Token", async () => {
  const { app } = await setup();
  const res = await app.request("/route", preflight("https://buero.example"));
  expect(res.status).toBe(204);
  expect(res.headers.get("Access-Control-Allow-Origin")).toBe("https://buero.example");
  expect(res.headers.get("Access-Control-Allow-Headers")).toContain("Authorization");
});

it("gibt fremden Seiten keine Freigabe", async () => {
  const { app } = await setup();
  const res = await app.request("/route", preflight("https://fremd.example"));
  expect(res.headers.get("Access-Control-Allow-Origin")).toBeNull();
});

it("schickt die Freigabe auch bei Fehlern, damit der Browser die Meldung lesen darf", async () => {
  const { app } = await setup();
  const res = await app.request("/addresses?q=a", { headers: { Origin: "https://buero.example" } });
  expect(res.status).toBe(401);
  expect(res.headers.get("Access-Control-Allow-Origin")).toBe("https://buero.example");
});

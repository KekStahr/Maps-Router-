import { generateKeyPair, SignJWT } from "jose";
import { describe, expect, it } from "vitest";
import { createTestKeys } from "./authTestKeys";
import { createJwtVerifier } from "./createJwtVerifier";

const ISSUER = "https://abc.supabase.co/auth/v1";

async function setup() {
  const keys = await createTestKeys(ISSUER);
  return { keys, verify: createJwtVerifier({ getKey: keys.getKey, issuer: ISSUER }) };
}

describe("createJwtVerifier", () => {
  it("akzeptiert ein gültiges Token und liefert die Benutzer-Id", async () => {
    const { keys, verify } = await setup();
    expect(await verify(await keys.signToken({ sub: "tech-7" }))).toEqual({ id: "tech-7", companyId: "firma-1" });
  });

  it.each(["", "   "])("liefert bei leerer Firma (%j) keine Firma, damit die Anmeldung mit 403 endet", async (companyId) => {
    const { keys, verify } = await setup();
    expect(await verify(await keys.signToken({ sub: "u", companyId }))).toEqual({ id: "u" });
  });

  it("lehnt falschen Aussteller ab", async () => {
    const { keys, verify } = await setup();
    await expect(verify(await keys.signToken({ iss: "https://fremd.example/auth/v1" }))).rejects.toThrow();
  });

  it("lehnt falsche Zielgruppe (z. B. anon) ab", async () => {
    const { keys, verify } = await setup();
    await expect(verify(await keys.signToken({ aud: "anon" }))).rejects.toThrow();
  });

  it("lehnt abgelaufene Token ab", async () => {
    const { keys, verify } = await setup();
    await expect(verify(await keys.signToken({ exp: "-1m" }))).rejects.toThrow();
  });

  it("lehnt Token ohne Benutzer-Id ab", async () => {
    const { keys, verify } = await setup();
    await expect(verify(await keys.signToken({ sub: "" }))).rejects.toThrow();
  });

  it("lehnt Token mit fremdem Schlüssel ab", async () => {
    const { verify } = await setup();
    const other = await generateKeyPair("ES256");
    const forged = await new SignJWT({})
      .setProtectedHeader({ alg: "ES256", kid: "test-key" })
      .setIssuer(ISSUER)
      .setAudience("authenticated")
      .setSubject("angreifer")
      .setExpirationTime("1h")
      .sign(other.privateKey);
    await expect(verify(forged)).rejects.toThrow();
  });

  it("lehnt HS256-Token ab (nur asymmetrische Verfahren)", async () => {
    const { verify } = await setup();
    const hs = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256", kid: "test-key" })
      .setIssuer(ISSUER)
      .setAudience("authenticated")
      .setSubject("x")
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode("geheim-geheim-geheim-geheim-geheim"));
    await expect(verify(hs)).rejects.toThrow();
  });
});

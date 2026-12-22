import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type JWTVerifyGetKey } from "jose";

/** Nur für Tests: lokales Schlüsselpaar und Token-Bau wie bei Supabase (ES256). */
export async function createTestKeys(issuer: string) {
  const { publicKey, privateKey } = await generateKeyPair("ES256");
  const jwk = { ...(await exportJWK(publicKey)), kid: "test-key", alg: "ES256", use: "sig" };
  const getKey: JWTVerifyGetKey = createLocalJWKSet({ keys: [jwk] });

  async function signToken(claims: { sub?: string; aud?: string; iss?: string; exp?: string; companyId?: string } = {}) {
    const jwt = new SignJWT({ company_id: claims.companyId ?? "firma-1" })
      .setProtectedHeader({ alg: "ES256", kid: "test-key" })
      .setIssuer(claims.iss ?? issuer)
      .setAudience(claims.aud ?? "authenticated")
      .setIssuedAt()
      .setExpirationTime(claims.exp ?? "1h");
    if (claims.sub !== "") jwt.setSubject(claims.sub ?? "user-1");
    return jwt.sign(privateKey);
  }
  return { getKey, signToken, privateKey };
}

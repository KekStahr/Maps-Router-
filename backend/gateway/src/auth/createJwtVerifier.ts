import { jwtVerify, type JWTVerifyGetKey } from "jose";
import type { VerifyToken } from "./authUser";

export interface JwtVerifierOptions {
  /** Schlüsselquelle: im Betrieb die JWKS von Supabase, im Test ein lokaler Schlüssel. */
  readonly getKey: JWTVerifyGetKey;
  /** Erwarteter Aussteller, bei Supabase `<SUPABASE_URL>/auth/v1`. */
  readonly issuer: string;
}

/** Nur asymmetrische Verfahren: HS256 ist ausgeschlossen (kein Verwechslungsangriff mit dem öffentlichen Schlüssel). */
const ALLOWED_ALGORITHMS = ["ES256", "RS256", "EdDSA"];

export function createJwtVerifier(options: JwtVerifierOptions): VerifyToken {
  return async (token) => {
    const { payload } = await jwtVerify(token, options.getKey, {
      issuer: options.issuer,
      audience: "authenticated", // Rolle "angemeldeter Benutzer" bei Supabase
      algorithms: ALLOWED_ALGORITHMS,
      requiredClaims: ["sub", "exp"],
    });
    // Schreibt der Supabase-Hook `custom_access_token_hook` ins Token.
    const companyId = payload["company_id"];
    return { id: String(payload.sub), ...(typeof companyId === "string" && companyId.trim() !== "" && { companyId }) };
  };
}

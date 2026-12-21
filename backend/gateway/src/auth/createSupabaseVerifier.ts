import { createRemoteJWKSet } from "jose";
import { createJwtVerifier } from "./createJwtVerifier";
import type { VerifyToken } from "./authUser";

/**
 * Prüft Supabase-Zugangstoken gegen die öffentlichen Schlüssel des Projekts.
 * `createRemoteJWKSet` holt die Schlüssel selbst, hält sie im Speicher und lädt bei neuer `kid` nach.
 */
export function createSupabaseVerifier(supabaseUrl: string): VerifyToken {
  const base = supabaseUrl.replace(/\/+$/, "");
  const jwks = createRemoteJWKSet(new URL(`${base}/auth/v1/.well-known/jwks.json`));
  return createJwtVerifier({ getKey: jwks, issuer: `${base}/auth/v1` });
}

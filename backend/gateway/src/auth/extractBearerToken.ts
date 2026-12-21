/** Holt das Token aus "Authorization: Bearer <token>". Gibt `undefined` zurück, wenn es fehlt. */
export function extractBearerToken(header: string | undefined): string | undefined {
  if (!header) return undefined;
  const match = /^Bearer +([^ ]+)$/i.exec(header.trim());
  return match?.[1];
}

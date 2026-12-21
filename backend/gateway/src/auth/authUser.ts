/** Der angemeldete Benutzer, aus dem geprüften Supabase-Token. */
export interface AuthUser {
  /** Supabase-Benutzer-Id (`sub`). */
  readonly id: string;
}

/** Prüft ein Token. Wirft, wenn es ungültig oder abgelaufen ist. */
export type VerifyToken = (token: string) => Promise<AuthUser>;

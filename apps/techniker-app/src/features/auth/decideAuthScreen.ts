export type ProfileState = "loading" | "error" | "none" | { readonly role: string };

export type AuthScreen = "checking" | "login" | "profile-error" | "no-company" | "wrong-role" | "ready";

export interface AuthInput {
  readonly sessionLoaded: boolean;
  readonly hasSession: boolean;
  readonly profile: ProfileState;
}

/** Welcher Anmelde-Bildschirm? Die App ist nur für Techniker. */
export function decideAuthScreen({ sessionLoaded, hasSession, profile }: AuthInput): AuthScreen {
  if (!sessionLoaded) return "checking";
  if (!hasSession) return "login";
  if (profile === "loading") return "checking";
  if (profile === "error") return "profile-error";
  if (profile === "none") return "no-company";
  return profile.role === "techniker" ? "ready" : "wrong-role";
}

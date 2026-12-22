import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError, type SupabaseClient } from "@supabase/supabase-js";

export interface InviteInput {
  readonly email: string;
  readonly displayName: string;
  readonly role: "techniker" | "verwaltung";
  readonly phone?: string;
}

const FALLBACK = "Die Einladung hat nicht geklappt. Bitte noch einmal versuchen.";
export const NOT_SET_UP =
  "Der Einladungsdienst ist noch nicht eingerichtet. Die Funktion invite-employee muss zuerst bei Supabase bereitgestellt werden.";

/** Legt den Mitarbeiter an und gibt den Einladungslink zurück. Es wird keine E-Mail verschickt. Wirft einen Text zum Anzeigen. */
export async function inviteEmployee(supabase: SupabaseClient, input: InviteInput): Promise<string> {
  const { email, displayName, role, phone } = input;
  const { data, error } = await supabase.functions.invoke("invite-employee", {
    body: { email, displayName, role, ...(phone && { phone }) },
  });
  if (error) {
    // Nicht erreichbar oder nicht bereitgestellt (404): der Dienst fehlt, es liegt nicht an der Eingabe.
    if (error instanceof FunctionsFetchError || error instanceof FunctionsRelayError) throw new Error(NOT_SET_UP);
    if (error instanceof FunctionsHttpError) {
      if (error.context.status === 404) throw new Error(NOT_SET_UP);
      const body: unknown = await error.context.json().catch(() => undefined);
      const message = (body as { error?: unknown } | undefined)?.error;
      if (typeof message === "string") throw new Error(message);
    }
    throw new Error(FALLBACK);
  }
  const link = (data as { link?: unknown } | null)?.link;
  if (typeof link !== "string" || link === "") throw new Error(FALLBACK);
  return link;
}

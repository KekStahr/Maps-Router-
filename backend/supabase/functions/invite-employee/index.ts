// Lädt einen Mitarbeiter in die EIGENE Firma ein. Läuft bei Supabase (Deno), der geheime Schlüssel bleibt dort.
// Es wird keine Mail verschickt: Die Verwaltung bekommt den Einladungslink und schickt ihn selbst (z. B. per WhatsApp).
// shortcut: kein Mailversand, bis ein eigener SMTP-Server eingetragen ist; dann inviteUserByEmail nehmen.
import { withSupabase } from "npm:@supabase/server@1";

const fail = (status: number, error: string) => Response.json({ error }, { status });
const text = (value: unknown, max: number) =>
  typeof value === "string" && value.trim().length > 0 && value.trim().length <= max ? value.trim() : undefined;

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method !== "POST") return fail(405, "Nur POST ist erlaubt.");
    const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
    const email = text(body?.email, 200)?.toLowerCase();
    const displayName = text(body?.displayName, 100);
    const phone = text(body?.phone, 40);
    const role = body?.role;
    if (!email?.includes("@") || !displayName || (role !== "techniker" && role !== "verwaltung")) {
      return fail(400, "Bitte Name, E-Mail und Rolle ausfüllen.");
    }

    // Die Firma kommt immer vom Einladenden, nie aus der Anfrage.
    const { data: caller } = await ctx.supabase
      .from("profiles")
      .select("company_id, role")
      .eq("id", ctx.userClaims?.id)
      .maybeSingle();
    if (caller?.role !== "verwaltung") return fail(403, "Nur die Verwaltung darf Mitarbeiter einladen.");

    const webUrl = Deno.env.get("WEB_URL");
    if (!webUrl) return fail(500, "Einladungen sind noch nicht eingerichtet (WEB_URL fehlt).");
    const invited = await ctx.supabaseAdmin.auth.admin.generateLink({ type: "invite", email, options: { redirectTo: webUrl } });
    if (invited.error) {
      console.error("[invite-employee]", invited.error.code);
      // Bewusst ungenau: nicht verraten, ob die Adresse schon bei einer anderen Firma benutzt wird.
      return fail(422, "Diese E-Mail-Adresse kann gerade nicht eingeladen werden. Bitte prüfen oder eine andere nehmen.");
    }

    const { error } = await ctx.supabaseAdmin.from("profiles").insert({
      id: invited.data.user.id,
      company_id: caller.company_id,
      display_name: displayName,
      role,
      phone: phone ?? null,
    });
    if (error) {
      // Kein halb angelegtes Konto zurücklassen, sonst scheitert der nächste Versuch.
      await ctx.supabaseAdmin.auth.admin.deleteUser(invited.data.user.id);
      console.error("[invite-employee]", error.code);
      return fail(500, "Die Einladung hat nicht geklappt. Bitte noch einmal versuchen.");
    }
    // Der Link ist ein Einmal-Zugang: nur an den Einladenden zurück, nie ins Log.
    return Response.json({ ok: true, link: invited.data.properties.action_link });
  }),
};

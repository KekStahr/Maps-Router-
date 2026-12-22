// Wird beim ersten Import ausgewertet, BEVOR supabase-js den Link-Teil (#...) aus der Adresse entfernt.
const params = new URLSearchParams(window.location.hash.replace(/^#/, ""));

/** Kam die Person über einen Einladungs- oder Passwort-vergessen-Link? Dann muss sie ein Passwort festlegen. */
export const openedFromPasswordLink: boolean = ["invite", "recovery"].includes(params.get("type") ?? "");

import { FunctionsFetchError, FunctionsHttpError, type SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { inviteEmployee, NOT_SET_UP } from "./inviteEmployee";

const input = { email: "a@b.de", displayName: "Anna", role: "techniker" as const };
const client = (result: { data?: unknown; error?: unknown }) =>
  ({ functions: { invoke: vi.fn(async () => ({ data: null, error: null, ...result })) } }) as unknown as SupabaseClient;

describe("inviteEmployee", () => {
  it("gibt den Link zurück und schickt Telefon nur, wenn es eins gibt", async () => {
    const supabase = client({ data: { ok: true, link: "https://x/invite" } });
    expect(await inviteEmployee(supabase, input)).toBe("https://x/invite");
    expect(supabase.functions.invoke).toHaveBeenCalledWith("invite-employee", { body: { ...input } });
    await inviteEmployee(supabase, { ...input, phone: "0221" });
    expect(vi.mocked(supabase.functions.invoke).mock.calls[1]![1]).toEqual({ body: { ...input, phone: "0221" } });
  });

  it("sagt klar, dass der Dienst fehlt, bei Verbindungsfehler und 404", async () => {
    await expect(inviteEmployee(client({ error: new FunctionsFetchError(new TypeError("x")) }), input)).rejects.toThrow(NOT_SET_UP);
    const notFound = new FunctionsHttpError(new Response("{}", { status: 404 }));
    await expect(inviteEmployee(client({ error: notFound }), input)).rejects.toThrow(NOT_SET_UP);
  });

  it("zeigt die Meldung der Funktion", async () => {
    const bad = new FunctionsHttpError(Response.json({ error: "Bitte Name, E-Mail und Rolle ausfüllen." }, { status: 400 }));
    await expect(inviteEmployee(client({ error: bad }), input)).rejects.toThrow("Bitte Name, E-Mail und Rolle ausfüllen.");
  });

  it("scheitert verständlich, wenn der Link fehlt", async () => {
    await expect(inviteEmployee(client({ data: { ok: true } }), input)).rejects.toThrow("Die Einladung hat nicht geklappt");
  });
});

import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test, vi } from "vitest";
import { reportStopUnreachable } from "./reportStopUnreachable";

const fake = (error: unknown = null) => {
  const rpc = vi.fn(async () => ({ data: null, error }));
  return { rpc, supabase: { rpc } as unknown as SupabaseClient };
};

test("ruft report_stop_unreachable, Notiz nur wenn vorhanden", async () => {
  const { rpc, supabase } = fake();
  await reportStopUnreachable(supabase, "s1", "spaeter", "Klingel kaputt");
  await reportStopUnreachable(supabase, "s1", "melden");
  expect(rpc.mock.calls).toEqual([
    ["report_stop_unreachable", { p_stop_id: "s1", p_action: "spaeter", p_note: "Klingel kaputt" }],
    ["report_stop_unreachable", { p_stop_id: "s1", p_action: "melden" }],
  ]);
});

test("gibt den Fehler der Datenbank weiter (z. B. nicht freigegeben)", async () => {
  const { supabase } = fake({ code: "42501", message: "Das hat die Verwaltung nicht freigegeben." });
  await expect(reportStopUnreachable(supabase, "s1", "ueberspringen")).rejects.toMatchObject({ code: "42501" });
});

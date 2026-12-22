import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test, vi } from "vitest";
import { deleteSpeedCameraReport, loadSpeedCamerasNear, reportSpeedCamera } from "./speedCameras";

const client = (result: { data?: unknown; error?: unknown }) => {
  const rpc = vi.fn(async () => ({ data: null, error: null, ...result }));
  return { supabase: { rpc } as unknown as SupabaseClient, rpc };
};

test("loadSpeedCamerasNear fragt mit Position und Standard-Radius", async () => {
  const rows = [{ id: "1", kind: "fest", lat: 50, lng: 7, created_at: "x", own: false }];
  const { supabase, rpc } = client({ data: rows });
  expect(await loadSpeedCamerasNear(supabase, { lat: 50, lng: 7 })).toEqual(rows);
  expect(rpc).toHaveBeenCalledWith("speed_cameras_near", { p_lat: 50, p_lng: 7, p_radius_m: 10_000 });
  await loadSpeedCamerasNear(supabase, { lat: 50, lng: 7 }, 3000);
  expect(rpc).toHaveBeenLastCalledWith("speed_cameras_near", { p_lat: 50, p_lng: 7, p_radius_m: 3000 });
});

test("reportSpeedCamera liefert die Id und reicht Fehler durch", async () => {
  const ok = client({ data: "abc" });
  expect(await reportSpeedCamera(ok.supabase, { kind: "mobil", lat: 1, lng: 2 })).toBe("abc");
  expect(ok.rpc).toHaveBeenCalledWith("report_speed_camera", { p_kind: "mobil", p_lat: 1, p_lng: 2 });
  const dup = client({ error: { code: "PT409", message: "schon gemeldet" } });
  await expect(reportSpeedCamera(dup.supabase, { kind: "fest", lat: 1, lng: 2 })).rejects.toMatchObject({ code: "PT409" });
});

test("deleteSpeedCameraReport meldet, ob etwas gelöscht wurde", async () => {
  const { supabase, rpc } = client({ data: false });
  expect(await deleteSpeedCameraReport(supabase, "id1")).toBe(false);
  expect(rpc).toHaveBeenCalledWith("delete_speed_camera_report", { p_id: "id1" });
});

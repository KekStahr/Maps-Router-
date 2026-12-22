import { describe, expect, it } from "vitest";
import { createdByThisCall, decideInvite } from "../functions/invite-employee/invitePolicy";

const now = Date.parse("2026-12-23T08:00:00Z");
const ago = (s: number) => new Date(now - s * 1000).toISOString();

describe("decideInvite", () => {
  it("lehnt ab, wenn das Konto schon ein Profil hat, und löscht nie (auch nicht ein frisches)", () => {
    for (const createdAt of [ago(1), ago(3600), undefined]) {
      expect(decideInvite({ profileExists: true, createdAt, nowMs: now })).toEqual({ action: "reject", rollbackOnFailure: false });
    }
  });

  it("macht weiter ohne Profil; zurückgerollt wird nur ein gerade angelegtes Konto", () => {
    expect(decideInvite({ profileExists: false, createdAt: ago(2), nowMs: now })).toEqual({ action: "proceed", rollbackOnFailure: true });
    // Altes Konto ohne Profil (z. B. Rest eines früheren Fehlers oder eingeladen, aber nie angenommen): nicht löschen.
    expect(decideInvite({ profileExists: false, createdAt: ago(600), nowMs: now })).toEqual({ action: "proceed", rollbackOnFailure: false });
  });
});

describe("createdByThisCall", () => {
  it("erkennt nur frische Konten; unlesbare Zeit zählt als nicht frisch", () => {
    expect(createdByThisCall(ago(29), now)).toBe(true);
    expect(createdByThisCall(ago(31), now)).toBe(false);
    expect(createdByThisCall("kaputt", now)).toBe(false);
    expect(createdByThisCall(undefined, now)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { arrivalRows } from "./arrivalRows";

const base = { label: "Familie Schmitz", address: "Hauptstr. 5, 50667 Köln" };

describe("arrivalRows", () => {
  it("zeigt alles in der Reihenfolge Name, Adresse, Telefon, Etage, Info", () => {
    const rows = arrivalRows({ ...base, phone: "+49 221 123-45", floor: "3. OG", note: "Waschmaschine pumpt nicht ab" });
    expect(rows.map((r) => r.kind)).toEqual(["name", "address", "phone", "floor", "info"]);
    expect(rows[2]).toMatchObject({ text: "+49 221 123-45", url: "tel:+4922112345" });
  });
  it("lässt leere Felder weg", () => {
    expect(arrivalRows(base).map((r) => r.kind)).toEqual(["name", "address"]);
    expect(arrivalRows({ ...base, floor: "  ", note: "" }).map((r) => r.kind)).toEqual(["name", "address"]);
  });
  it("lässt eine Nummer ohne Ziffern weg, denn man könnte sie nicht anrufen", () => {
    expect(arrivalRows({ ...base, phone: "keine" }).map((r) => r.kind)).toEqual(["name", "address"]);
  });
  it("zeigt Etage auch ohne Info und umgekehrt", () => {
    expect(arrivalRows({ ...base, floor: "EG" }).map((r) => r.kind)).toEqual(["name", "address", "floor"]);
    expect(arrivalRows({ ...base, note: "Herd defekt" }).map((r) => r.kind)).toEqual(["name", "address", "info"]);
  });
});

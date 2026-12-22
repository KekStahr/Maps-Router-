import { describe, expect, it } from "vitest";
import { dayEndTarget, nearestBranch, type Branch } from "./dayEndTarget";

const koeln: Branch = { id: "k", name: "Köln", lat: 50.94, lng: 6.96 };
const bonn: Branch = { id: "b", name: "Bonn", lat: 50.73, lng: 7.1 };

describe("nearestBranch", () => {
  it("wählt die nächste Filiale", () => {
    expect(nearestBranch({ lat: 50.9, lng: 7.0 }, [bonn, koeln])?.id).toBe("k");
    expect(nearestBranch({ lat: 50.7, lng: 7.1 }, [koeln, bonn])?.id).toBe("b");
  });
  it("gibt ohne Filialen null zurück", () => {
    expect(nearestBranch({ lat: 50, lng: 8 }, [])).toBeNull();
  });
});

describe("dayEndTarget", () => {
  it("Nach Hause: Heimkoordinaten, sonst null", () => {
    const base = { choice: "nach-hause", branchId: null, branches: [koeln] } as const;
    expect(dayEndTarget({ ...base, home: { lat: 1, lng: 2 } })?.position).toEqual({ lat: 1, lng: 2 });
    expect(dayEndTarget({ ...base, home: null })).toBeNull();
  });
  it("Filiale: die gewählte Filiale", () => {
    const target = dayEndTarget({ choice: "filiale", branchId: "b", branches: [koeln, bonn], home: null });
    expect(target).toEqual({ position: { lat: 50.73, lng: 7.1 }, label: "Bonn" });
    expect(dayEndTarget({ choice: "filiale", branchId: "x", branches: [koeln], home: null })).toBeNull();
  });
});

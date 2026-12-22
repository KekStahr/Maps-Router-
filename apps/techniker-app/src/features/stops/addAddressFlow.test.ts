import { describe, expect, it, vi } from "vitest";
import { addAddressFlow } from "./addAddressFlow";

const deps = (reorder: () => Promise<void>) => ({
  addStop: vi.fn(async () => {}),
  reload: vi.fn(async () => "snap"),
  optimize: vi.fn(async () => ["a", "b"]),
  reorder: vi.fn(reorder),
});

describe("addAddressFlow", () => {
  it("hängt an, lädt, sortiert und speichert einmal", async () => {
    const d = deps(async () => {});
    await addAddressFlow(d);
    expect(d.addStop).toHaveBeenCalledTimes(1);
    expect(d.reorder).toHaveBeenCalledWith("snap", ["a", "b"]);
  });

  it("lädt bei PT409 neu und versucht es genau einmal wieder", async () => {
    let calls = 0;
    const d = deps(async () => {
      if (++calls === 1) throw { code: "PT409" };
    });
    await addAddressFlow(d);
    expect(d.reload).toHaveBeenCalledTimes(2);
    expect(d.optimize).toHaveBeenCalledTimes(2);
    expect(d.addStop).toHaveBeenCalledTimes(1);
  });

  it("gibt nach einem zweiten PT409 auf", async () => {
    const d = deps(async () => {
      throw { code: "PT409" };
    });
    await expect(addAddressFlow(d)).rejects.toEqual({ code: "PT409" });
    expect(d.reorder).toHaveBeenCalledTimes(2);
  });

  it("wiederholt andere Fehler nicht", async () => {
    const d = deps(async () => {
      throw new Error("kaputt");
    });
    await expect(addAddressFlow(d)).rejects.toThrow("kaputt");
    expect(d.reorder).toHaveBeenCalledTimes(1);
  });
});

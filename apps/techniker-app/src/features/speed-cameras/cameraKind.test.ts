import { expect, it } from "vitest";
import { KIND_LABEL, kindShape } from "./cameraKind";

it("Standblitzer und mobiler Blitzer haben verschiedene Namen und Formen", () => {
  expect(KIND_LABEL.fest).toBe("Standblitzer");
  expect(KIND_LABEL.mobil).toBe("Mobiler Blitzer");
  expect(kindShape("fest")).toBe("pole");
  expect(kindShape("mobil")).toBe("tripod");
});

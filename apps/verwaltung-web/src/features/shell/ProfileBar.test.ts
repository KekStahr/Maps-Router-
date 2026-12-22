import { expect, it } from "vitest";
import { initials } from "./ProfileBar";

it("nimmt den ersten und letzten Namen", () => {
  expect(initials("Anna Meier")).toBe("AM");
  expect(initials("Hans Peter Öztürk")).toBe("HÖ");
  expect(initials("  clara ")).toBe("C");
  expect(initials("")).toBe("?");
});

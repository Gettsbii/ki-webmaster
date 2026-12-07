import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("verbindet Klassen und ignoriert falsy-Werte", () => {
    expect(cn("a", false, undefined, "b")).toBe("a b");
  });

  it("löst widersprüchliche Tailwind-Klassen zugunsten der letzten auf", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});

import { describe, expect, it } from "vitest";
import { cn, formatPrice, getInitials, minutesToTime, slugify, timeToMinutes } from "@/lib/utils";

describe("utils", () => {
  it("cn combina clases", () => {
    expect(cn("px-2", false && "hidden", "py-1")).toBe("px-2 py-1");
  });

  it("slugify normaliza texto", () => {
    expect(slugify("Barbería El Trono!")).toBe("barberia-el-trono");
  });

  it("formatPrice formatea moneda", () => {
    expect(formatPrice(1500)).toContain("1,500");
  });

  it("convierte tiempo", () => {
    expect(timeToMinutes("09:30")).toBe(570);
    expect(minutesToTime(570)).toBe("09:30");
  });

  it("getInitials genera iniciales", () => {
    expect(getInitials("Ana Maria Perez")).toBe("AM");
  });
});

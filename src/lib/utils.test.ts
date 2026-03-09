import { cn, formatCurrency } from "@/lib/utils";

describe("cn", () => {
  it("merges multiple class names", () => {
    expect(cn("foo", "bar")).toBe("foo bar");
  });

  it("handles conditional classes", () => {
    const isActive = true;
    const isDisabled = false;
    expect(cn("base", isActive && "active", isDisabled && "disabled")).toBe(
      "base active"
    );
  });

  it("handles undefined, null, and false values", () => {
    expect(cn("base", undefined, null, false, "end")).toBe("base end");
  });

  it("merges conflicting Tailwind classes keeping the last one", () => {
    expect(cn("p-4", "p-2")).toBe("p-2");
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
    expect(cn("bg-white", "bg-black")).toBe("bg-black");
  });
});

describe("formatCurrency", () => {
  it("formats whole numbers with two decimal places", () => {
    expect(formatCurrency(100)).toBe("$100.00");
  });

  it("formats decimal values correctly", () => {
    expect(formatCurrency(49.99)).toBe("$49.99");
    expect(formatCurrency(10.5)).toBe("$10.50");
  });

  it("formats large numbers with commas", () => {
    expect(formatCurrency(1234567.89)).toBe("$1,234,567.89");
  });

  it("handles zero", () => {
    expect(formatCurrency(0)).toBe("$0.00");
  });

  it("handles negative numbers", () => {
    expect(formatCurrency(-1234.56)).toBe("$-1,234.56");
    expect(formatCurrency(-5)).toBe("$-5.00");
  });
});

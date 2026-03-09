import {
  createBudgetSchema,
  updateBudgetSchema,
} from "@/lib/validations/budget";

describe("createBudgetSchema", () => {
  const validInput = {
    amount: 500,
    month: "2024-06",
    categoryId: "cat-123",
  };

  it("accepts valid input", () => {
    const result = createBudgetSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  describe("amount", () => {
    it("rejects missing amount", () => {
      const { amount: _, ...input } = validInput;
      const result = createBudgetSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects zero amount", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        amount: 0,
      });
      expect(result.success).toBe(false);
    });

    it("rejects negative amount", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        amount: -100,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Amount must be a positive number"
        );
      }
    });

    it("accepts small positive amount", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        amount: 0.01,
      });
      expect(result.success).toBe(true);
    });

    it("accepts large amount", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        amount: 999999.99,
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-number amount", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        amount: "500",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("month", () => {
    it("rejects missing month", () => {
      const { month: _, ...input } = validInput;
      const result = createBudgetSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("accepts valid month January (01)", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-01",
      });
      expect(result.success).toBe(true);
    });

    it("accepts valid month December (12)", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-12",
      });
      expect(result.success).toBe(true);
    });

    it("rejects month 00", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-00",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Month must be in YYYY-MM format"
        );
      }
    });

    it("rejects month 13", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-13",
      });
      expect(result.success).toBe(false);
    });

    it("rejects month without leading zero", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-1",
      });
      expect(result.success).toBe(false);
    });

    it("rejects full date format YYYY-MM-DD", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024-06-15",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty string month", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "",
      });
      expect(result.success).toBe(false);
    });

    it("rejects non-string month", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: 202406,
      });
      expect(result.success).toBe(false);
    });

    it("rejects month with wrong separator", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "2024/06",
      });
      expect(result.success).toBe(false);
    });

    it("rejects month with 3-digit year", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        month: "024-06",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("categoryId", () => {
    it("rejects missing categoryId", () => {
      const { categoryId: _, ...input } = validInput;
      const result = createBudgetSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects non-string categoryId", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        categoryId: 123,
      });
      expect(result.success).toBe(false);
    });

    it("accepts any string categoryId", () => {
      const result = createBudgetSchema.safeParse({
        ...validInput,
        categoryId: "any-format-id",
      });
      expect(result.success).toBe(true);
    });
  });

  it("rejects empty object", () => {
    const result = createBudgetSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("updateBudgetSchema", () => {
  it("accepts valid amount", () => {
    const result = updateBudgetSchema.safeParse({ amount: 750 });
    expect(result.success).toBe(true);
  });

  it("accepts an empty object (amount is optional)", () => {
    const result = updateBudgetSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("rejects zero amount when provided", () => {
    const result = updateBudgetSchema.safeParse({ amount: 0 });
    expect(result.success).toBe(false);
  });

  it("rejects negative amount when provided", () => {
    const result = updateBudgetSchema.safeParse({ amount: -50 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe(
        "Amount must be a positive number"
      );
    }
  });

  it("rejects non-number amount when provided", () => {
    const result = updateBudgetSchema.safeParse({ amount: "500" });
    expect(result.success).toBe(false);
  });

  it("accepts small positive amount", () => {
    const result = updateBudgetSchema.safeParse({ amount: 0.01 });
    expect(result.success).toBe(true);
  });

  it("does not accept month field (not in schema)", () => {
    const result = updateBudgetSchema.safeParse({
      amount: 500,
      month: "2024-06",
    });
    // Zod strips unknown keys by default, so it passes but month is stripped
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("month");
    }
  });

  it("does not accept categoryId field (not in schema)", () => {
    const result = updateBudgetSchema.safeParse({
      amount: 500,
      categoryId: "cat-123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).not.toHaveProperty("categoryId");
    }
  });
});

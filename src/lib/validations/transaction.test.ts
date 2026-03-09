import {
  createTransactionSchema,
  updateTransactionSchema,
  transactionFilterSchema,
} from "@/lib/validations/transaction";

describe("createTransactionSchema", () => {
  const validInput = {
    amount: 100.5,
    type: "INCOME" as const,
    description: "Salary",
    date: "2024-01-15",
    categoryId: "cat-123",
  };

  it("accepts valid input with all fields", () => {
    const result = createTransactionSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("accepts valid input without optional description", () => {
    const { description: _, ...input } = validInput;
    const result = createTransactionSchema.safeParse(input);
    expect(result.success).toBe(true);
  });

  it("accepts date as a Date object", () => {
    const result = createTransactionSchema.safeParse({
      ...validInput,
      date: new Date("2024-01-15"),
    });
    expect(result.success).toBe(true);
  });

  it("accepts date as a string", () => {
    const result = createTransactionSchema.safeParse({
      ...validInput,
      date: "2024-01-15",
    });
    expect(result.success).toBe(true);
  });

  describe("amount", () => {
    it("rejects missing amount", () => {
      const { amount: _, ...input } = validInput;
      const result = createTransactionSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects zero amount", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        amount: 0,
      });
      expect(result.success).toBe(false);
    });

    it("rejects negative amount", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        amount: -50,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Amount must be a positive number"
        );
      }
    });

    it("accepts small positive amount", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        amount: 0.01,
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-number amount", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        amount: "100",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("type", () => {
    it("accepts INCOME type", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        type: "INCOME",
      });
      expect(result.success).toBe(true);
    });

    it("accepts EXPENSE type", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        type: "EXPENSE",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid type", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        type: "TRANSFER",
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing type", () => {
      const { type: _, ...input } = validInput;
      const result = createTransactionSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects lowercase type", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        type: "income",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("description", () => {
    it("accepts undefined description", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        description: undefined,
      });
      expect(result.success).toBe(true);
    });

    it("accepts empty string description", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        description: "",
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-string description", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        description: 123,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("date", () => {
    it("rejects missing date", () => {
      const { date: _, ...input } = validInput;
      const result = createTransactionSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects non-string non-date value", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        date: 12345,
      });
      expect(result.success).toBe(false);
    });

    it("rejects boolean date", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        date: true,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("categoryId", () => {
    it("rejects missing categoryId", () => {
      const { categoryId: _, ...input } = validInput;
      const result = createTransactionSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects non-string categoryId", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        categoryId: 123,
      });
      expect(result.success).toBe(false);
    });

    it("accepts any string categoryId", () => {
      const result = createTransactionSchema.safeParse({
        ...validInput,
        categoryId: "any-id-format",
      });
      expect(result.success).toBe(true);
    });
  });

  it("rejects empty object", () => {
    const result = createTransactionSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("updateTransactionSchema", () => {
  it("accepts a full valid input", () => {
    const result = updateTransactionSchema.safeParse({
      amount: 200,
      type: "EXPENSE",
      description: "Updated",
      date: "2024-02-01",
      categoryId: "cat-456",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an empty object (all fields optional)", () => {
    const result = updateTransactionSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts only amount", () => {
    const result = updateTransactionSchema.safeParse({ amount: 50 });
    expect(result.success).toBe(true);
  });

  it("accepts only type", () => {
    const result = updateTransactionSchema.safeParse({ type: "INCOME" });
    expect(result.success).toBe(true);
  });

  it("accepts only description", () => {
    const result = updateTransactionSchema.safeParse({
      description: "Updated description",
    });
    expect(result.success).toBe(true);
  });

  it("accepts only date", () => {
    const result = updateTransactionSchema.safeParse({ date: "2024-03-01" });
    expect(result.success).toBe(true);
  });

  it("accepts only categoryId", () => {
    const result = updateTransactionSchema.safeParse({
      categoryId: "cat-789",
    });
    expect(result.success).toBe(true);
  });

  it("still validates field constraints when provided", () => {
    const result = updateTransactionSchema.safeParse({ amount: -10 });
    expect(result.success).toBe(false);
  });

  it("rejects invalid type when provided", () => {
    const result = updateTransactionSchema.safeParse({ type: "INVALID" });
    expect(result.success).toBe(false);
  });
});

describe("transactionFilterSchema", () => {
  it("accepts an empty object (all fields optional)", () => {
    const result = transactionFilterSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts valid filter with all fields", () => {
    const result = transactionFilterSchema.safeParse({
      type: "INCOME",
      categoryId: "cat-123",
      startDate: "2024-01-01",
      endDate: "2024-12-31",
    });
    expect(result.success).toBe(true);
  });

  it("accepts filter with only type", () => {
    const result = transactionFilterSchema.safeParse({ type: "EXPENSE" });
    expect(result.success).toBe(true);
  });

  it("accepts filter with only categoryId", () => {
    const result = transactionFilterSchema.safeParse({
      categoryId: "cat-123",
    });
    expect(result.success).toBe(true);
  });

  it("accepts Date objects for startDate and endDate", () => {
    const result = transactionFilterSchema.safeParse({
      startDate: new Date("2024-01-01"),
      endDate: new Date("2024-12-31"),
    });
    expect(result.success).toBe(true);
  });

  it("accepts string dates for startDate and endDate", () => {
    const result = transactionFilterSchema.safeParse({
      startDate: "2024-01-01",
      endDate: "2024-12-31",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid type value", () => {
    const result = transactionFilterSchema.safeParse({ type: "TRANSFER" });
    expect(result.success).toBe(false);
  });

  it("rejects non-string non-date startDate", () => {
    const result = transactionFilterSchema.safeParse({ startDate: 12345 });
    expect(result.success).toBe(false);
  });

  it("rejects non-string non-date endDate", () => {
    const result = transactionFilterSchema.safeParse({ endDate: true });
    expect(result.success).toBe(false);
  });
});

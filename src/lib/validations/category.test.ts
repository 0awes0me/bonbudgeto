import {
  createCategorySchema,
  updateCategorySchema,
} from "@/lib/validations/category";

describe("createCategorySchema", () => {
  const validInput = {
    name: "Groceries",
    type: "EXPENSE" as const,
  };

  it("accepts valid input with required fields only", () => {
    const result = createCategorySchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("accepts valid input with all fields", () => {
    const result = createCategorySchema.safeParse({
      ...validInput,
      icon: "cart",
      color: "#ff0000",
    });
    expect(result.success).toBe(true);
  });

  describe("name", () => {
    it("rejects missing name", () => {
      const { name: _, ...input } = validInput;
      const result = createCategorySchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects empty string name", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        name: "",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Name is required");
      }
    });

    it("accepts name with exactly 1 character", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        name: "A",
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-string name", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        name: 123,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("type", () => {
    it("accepts INCOME type", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        type: "INCOME",
      });
      expect(result.success).toBe(true);
    });

    it("accepts EXPENSE type", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        type: "EXPENSE",
      });
      expect(result.success).toBe(true);
    });

    it("rejects invalid type", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        type: "SAVINGS",
      });
      expect(result.success).toBe(false);
    });

    it("rejects missing type", () => {
      const { type: _, ...input } = validInput;
      const result = createCategorySchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects lowercase type", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        type: "expense",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("icon", () => {
    it("accepts undefined icon", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        icon: undefined,
      });
      expect(result.success).toBe(true);
    });

    it("accepts string icon", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        icon: "wallet",
      });
      expect(result.success).toBe(true);
    });

    it("accepts empty string icon", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        icon: "",
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-string icon", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        icon: 42,
      });
      expect(result.success).toBe(false);
    });
  });

  describe("color", () => {
    it("accepts undefined color", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        color: undefined,
      });
      expect(result.success).toBe(true);
    });

    it("accepts string color", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        color: "#00ff00",
      });
      expect(result.success).toBe(true);
    });

    it("accepts empty string color", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        color: "",
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-string color", () => {
      const result = createCategorySchema.safeParse({
        ...validInput,
        color: 123,
      });
      expect(result.success).toBe(false);
    });
  });

  it("rejects empty object", () => {
    const result = createCategorySchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("updateCategorySchema", () => {
  it("accepts a full valid input", () => {
    const result = updateCategorySchema.safeParse({
      name: "Updated",
      type: "INCOME",
      icon: "star",
      color: "#0000ff",
    });
    expect(result.success).toBe(true);
  });

  it("accepts an empty object (all fields optional)", () => {
    const result = updateCategorySchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("accepts only name", () => {
    const result = updateCategorySchema.safeParse({ name: "New Name" });
    expect(result.success).toBe(true);
  });

  it("accepts only type", () => {
    const result = updateCategorySchema.safeParse({ type: "EXPENSE" });
    expect(result.success).toBe(true);
  });

  it("accepts only icon", () => {
    const result = updateCategorySchema.safeParse({ icon: "new-icon" });
    expect(result.success).toBe(true);
  });

  it("accepts only color", () => {
    const result = updateCategorySchema.safeParse({ color: "#abcdef" });
    expect(result.success).toBe(true);
  });

  it("still validates name min length when provided", () => {
    const result = updateCategorySchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("still validates type enum when provided", () => {
    const result = updateCategorySchema.safeParse({ type: "INVALID" });
    expect(result.success).toBe(false);
  });
});

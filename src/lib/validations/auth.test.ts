import { loginSchema, registerSchema } from "@/lib/validations/auth";

describe("loginSchema", () => {
  it("accepts valid login input", () => {
    const result = loginSchema.safeParse({
      email: "user@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  describe("email", () => {
    it("rejects missing email", () => {
      const result = loginSchema.safeParse({
        password: "password123",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty string email", () => {
      const result = loginSchema.safeParse({
        email: "",
        password: "password123",
      });
      expect(result.success).toBe(false);
    });

    it("rejects invalid email format", () => {
      const result = loginSchema.safeParse({
        email: "not-an-email",
        password: "password123",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Invalid email address");
      }
    });

    it("rejects email without domain", () => {
      const result = loginSchema.safeParse({
        email: "user@",
        password: "password123",
      });
      expect(result.success).toBe(false);
    });

    it("rejects non-string email", () => {
      const result = loginSchema.safeParse({
        email: 123,
        password: "password123",
      });
      expect(result.success).toBe(false);
    });
  });

  describe("password", () => {
    it("rejects missing password", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
      });
      expect(result.success).toBe(false);
    });

    it("rejects empty string password", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: "",
      });
      expect(result.success).toBe(false);
    });

    it("rejects password shorter than 6 characters", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: "12345",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must be at least 6 characters"
        );
      }
    });

    it("accepts password with exactly 6 characters", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: "123456",
      });
      expect(result.success).toBe(true);
    });

    it("rejects non-string password", () => {
      const result = loginSchema.safeParse({
        email: "user@example.com",
        password: 123456,
      });
      expect(result.success).toBe(false);
    });
  });

  it("rejects empty object", () => {
    const result = loginSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  const validInput = {
    name: "John Doe",
    email: "john@example.com",
    password: "password123",
  };

  it("accepts valid register input", () => {
    const result = registerSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  describe("name", () => {
    it("rejects missing name", () => {
      const { name: _, ...input } = validInput;
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects empty string name", () => {
      const result = registerSchema.safeParse({ ...validInput, name: "" });
      expect(result.success).toBe(false);
    });

    it("rejects name with only 1 character", () => {
      const result = registerSchema.safeParse({ ...validInput, name: "A" });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Name must be at least 2 characters"
        );
      }
    });

    it("accepts name with exactly 2 characters", () => {
      const result = registerSchema.safeParse({ ...validInput, name: "AB" });
      expect(result.success).toBe(true);
    });

    it("rejects non-string name", () => {
      const result = registerSchema.safeParse({ ...validInput, name: 42 });
      expect(result.success).toBe(false);
    });
  });

  describe("email", () => {
    it("rejects missing email", () => {
      const { email: _, ...input } = validInput;
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects invalid email format", () => {
      const result = registerSchema.safeParse({
        ...validInput,
        email: "invalid",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe("Invalid email address");
      }
    });
  });

  describe("password", () => {
    it("rejects missing password", () => {
      const { password: _, ...input } = validInput;
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("rejects password shorter than 6 characters", () => {
      const result = registerSchema.safeParse({
        ...validInput,
        password: "short",
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toBe(
          "Password must be at least 6 characters"
        );
      }
    });

    it("accepts password with exactly 6 characters", () => {
      const result = registerSchema.safeParse({
        ...validInput,
        password: "abcdef",
      });
      expect(result.success).toBe(true);
    });
  });

  it("rejects empty object", () => {
    const result = registerSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    budget: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
    transaction: { aggregate: vi.fn() },
  },
}));

// Mock auth
vi.mock("@/lib/auth", () => ({
  auth: (...args: unknown[]) => mockAuth(...args),
}));

// Mock prisma
vi.mock("@/lib/prisma", () => ({
  prisma: mockPrisma,
}));

// Import after mocks
import { GET, POST } from "./route";

const authenticatedSession = {
  user: { id: "user-1", name: "Test User", email: "test@test.com" },
};

describe("GET /api/v1/budgets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const request = new Request("http://localhost/api/v1/budgets?month=2026-03");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns budgets with spent amounts for a given month", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const mockBudgets = [
      {
        id: "budget-1",
        amount: 500,
        month: "2026-03",
        categoryId: "cat-1",
        userId: "user-1",
        category: {
          id: "cat-1",
          name: "Food",
          icon: "utensils",
          color: "#ff0000",
          type: "EXPENSE",
        },
      },
      {
        id: "budget-2",
        amount: 200,
        month: "2026-03",
        categoryId: "cat-2",
        userId: "user-1",
        category: {
          id: "cat-2",
          name: "Transport",
          icon: "car",
          color: "#0000ff",
          type: "EXPENSE",
        },
      },
    ];
    mockPrisma.budget.findMany.mockResolvedValue(mockBudgets);
    mockPrisma.transaction.aggregate
      .mockResolvedValueOnce({ _sum: { amount: 350 } })
      .mockResolvedValueOnce({ _sum: { amount: null } });

    const request = new Request("http://localhost/api/v1/budgets?month=2026-03");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toHaveLength(2);
    expect(json.data[0]).toEqual({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      category: {
        id: "cat-1",
        name: "Food",
        icon: "utensils",
        color: "#ff0000",
        type: "EXPENSE",
      },
      spent: 350,
    });
    expect(json.data[1].spent).toBe(0);
  });

  it("returns 400 for invalid month format", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/budgets?month=invalid");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Invalid month format. Use YYYY-MM.");
  });

  it("returns 400 for month with invalid digits", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/budgets?month=2026-13");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Invalid month format. Use YYYY-MM.");
  });

  it("validates month format strictly", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/budgets?month=2026-00");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findMany.mockRejectedValue(new Error("DB error"));

    const request = new Request("http://localhost/api/v1/budgets?month=2026-03");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to fetch budgets");
  });
});

describe("POST /api/v1/budgets", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 500,
        month: "2026-03",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("creates a budget successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findFirst.mockResolvedValue(null);

    const createdBudget = {
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
      category: {
        id: "cat-1",
        name: "Food",
        icon: "utensils",
        color: "#ff0000",
        type: "EXPENSE",
      },
    };
    mockPrisma.budget.create.mockResolvedValue(createdBudget);

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 500,
        month: "2026-03",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe("budget-1");
    expect(json.data.amount).toBe(500);
    expect(json.data.spent).toBe(0);
    expect(json.data.category.name).toBe("Food");
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: -100,
        month: "invalid",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 400 when amount is missing", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        month: "2026-03",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
  });

  it("returns 409 when budget already exists for category + month", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findFirst.mockResolvedValue({
      id: "existing-budget",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
    });

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 600,
        month: "2026-03",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(409);
    expect(json.success).toBe(false);
    expect(json.error).toBe("A budget for this category and month already exists");
    expect(mockPrisma.budget.findFirst).toHaveBeenCalledWith({
      where: {
        categoryId: "cat-1",
        month: "2026-03",
        userId: "user-1",
      },
    });
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findFirst.mockResolvedValue(null);
    mockPrisma.budget.create.mockRejectedValue(new Error("DB error"));

    const request = new Request("http://localhost/api/v1/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 500,
        month: "2026-03",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to create budget");
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    budget: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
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
import { PUT, DELETE } from "./route";

const authenticatedSession = {
  user: { id: "user-1", name: "Test User", email: "test@test.com" },
};

describe("PUT /api/v1/budgets/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 600 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: -100 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 404 when budget not found", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/budgets/nonexistent", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 600 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Budget not found");
  });

  it("returns 404 when budget belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "other-user",
    });

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 600 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Budget not found");
  });

  it("updates budget successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
    });

    const updatedBudget = {
      id: "budget-1",
      amount: 600,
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
    mockPrisma.budget.update.mockResolvedValue(updatedBudget);

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 600 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.amount).toBe(600);
    expect(json.data.category.name).toBe("Food");
    expect(mockPrisma.budget.update).toHaveBeenCalledWith({
      where: { id: "budget-1" },
      data: { amount: 600 },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
            type: true,
          },
        },
      },
    });
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
    });
    mockPrisma.budget.update.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 600 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to update budget");
  });
});

describe("DELETE /api/v1/budgets/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 404 when budget not found or belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/budgets/nonexistent", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Budget not found");
  });

  it("deletes budget successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
    });
    mockPrisma.budget.delete.mockResolvedValue({ id: "budget-1" });

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe("budget-1");
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.budget.findUnique.mockResolvedValue({
      id: "budget-1",
      amount: 500,
      month: "2026-03",
      categoryId: "cat-1",
      userId: "user-1",
    });
    mockPrisma.budget.delete.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "budget-1" });
    const request = new Request("http://localhost/api/v1/budgets/budget-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to delete budget");
  });
});

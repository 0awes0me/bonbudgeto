import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    category: { findMany: vi.fn(), findFirst: vi.fn(), create: vi.fn() },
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

describe("GET /api/v1/categories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns categories with counts on success", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const mockCategories = [
      {
        id: "cat-1",
        name: "Food",
        type: "EXPENSE",
        icon: "utensils",
        color: "#ff0000",
        userId: "user-1",
        _count: { transactions: 5, budgets: 1 },
      },
      {
        id: "cat-2",
        name: "Salary",
        type: "INCOME",
        icon: "wallet",
        color: "#00ff00",
        userId: "user-1",
        _count: { transactions: 2, budgets: 0 },
      },
    ];
    mockPrisma.category.findMany.mockResolvedValue(mockCategories);

    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toHaveLength(2);
    expect(json.data[0]._count.transactions).toBe(5);
    expect(json.data[1]._count.budgets).toBe(0);
    expect(mockPrisma.category.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      include: { _count: { select: { transactions: true, budgets: true } } },
      orderBy: { name: "asc" },
    });
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findMany.mockRejectedValue(new Error("DB error"));

    const response = await GET();
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to fetch categories");
  });
});

describe("POST /api/v1/categories", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const request = new Request("http://localhost/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Food", type: "EXPENSE" }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("creates a category successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findFirst.mockResolvedValue(null);

    const createdCategory = {
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      icon: null,
      color: null,
      userId: "user-1",
    };
    mockPrisma.category.create.mockResolvedValue(createdCategory);

    const request = new Request("http://localhost/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Food", type: "EXPENSE" }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data).toEqual(createdCategory);
    expect(mockPrisma.category.create).toHaveBeenCalledWith({
      data: {
        name: "Food",
        type: "EXPENSE",
        userId: "user-1",
      },
    });
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", type: "INVALID_TYPE" }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 409 for duplicate category (same name + type + userId)", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findFirst.mockResolvedValue({
      id: "existing-cat",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });

    const request = new Request("http://localhost/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Food", type: "EXPENSE" }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(409);
    expect(json.success).toBe(false);
    expect(json.error).toBe("A category with this name and type already exists");
    expect(mockPrisma.category.findFirst).toHaveBeenCalledWith({
      where: {
        name: "Food",
        type: "EXPENSE",
        userId: "user-1",
      },
    });
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findFirst.mockResolvedValue(null);
    mockPrisma.category.create.mockRejectedValue(new Error("DB error"));

    const request = new Request("http://localhost/api/v1/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Food", type: "EXPENSE" }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to create category");
  });
});

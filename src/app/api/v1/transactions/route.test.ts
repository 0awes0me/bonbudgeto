import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    category: { findUnique: vi.fn() },
    transaction: { findMany: vi.fn(), count: vi.fn(), create: vi.fn() },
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

describe("GET /api/v1/transactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const request = new NextRequest("http://localhost/api/v1/transactions");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns paginated transactions on success", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const mockTransactions = [
      {
        id: "txn-1",
        amount: 50,
        type: "EXPENSE",
        description: "Groceries",
        date: "2026-03-01T00:00:00.000Z",
        userId: "user-1",
        categoryId: "cat-1",
        category: { id: "cat-1", name: "Food", icon: "utensils", color: "#ff0000" },
      },
    ];
    mockPrisma.transaction.findMany.mockResolvedValue(mockTransactions);
    mockPrisma.transaction.count.mockResolvedValue(1);

    const request = new NextRequest("http://localhost/api/v1/transactions?page=1&limit=10");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.transactions).toHaveLength(1);
    expect(json.data.total).toBe(1);
    expect(json.data.page).toBe(1);
    expect(json.data.limit).toBe(10);
  });

  it("applies type filter", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findMany.mockResolvedValue([]);
    mockPrisma.transaction.count.mockResolvedValue(0);

    const request = new NextRequest("http://localhost/api/v1/transactions?type=EXPENSE");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(mockPrisma.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "user-1",
          type: "EXPENSE",
        }),
      })
    );
  });

  it("applies categoryId filter", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findMany.mockResolvedValue([]);
    mockPrisma.transaction.count.mockResolvedValue(0);

    const request = new NextRequest("http://localhost/api/v1/transactions?categoryId=cat-1");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(mockPrisma.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "user-1",
          categoryId: "cat-1",
        }),
      })
    );
  });

  it("applies date range filter", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findMany.mockResolvedValue([]);
    mockPrisma.transaction.count.mockResolvedValue(0);

    const request = new NextRequest(
      "http://localhost/api/v1/transactions?startDate=2026-01-01&endDate=2026-01-31"
    );
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(mockPrisma.transaction.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          userId: "user-1",
          date: {
            gte: new Date("2026-01-01"),
            lte: new Date("2026-01-31"),
          },
        }),
      })
    );
  });

  it("returns 400 for invalid filter params", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new NextRequest("http://localhost/api/v1/transactions?type=INVALID");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findMany.mockRejectedValue(new Error("DB error"));

    const request = new NextRequest("http://localhost/api/v1/transactions");
    const response = await GET(request);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to fetch transactions");
  });
});

describe("POST /api/v1/transactions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 50,
        type: "EXPENSE",
        date: "2026-03-01",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("creates a transaction successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });

    const createdTransaction = {
      id: "txn-1",
      amount: 50,
      type: "EXPENSE",
      description: "Groceries",
      date: "2026-03-01T00:00:00.000Z",
      userId: "user-1",
      categoryId: "cat-1",
      category: { id: "cat-1", name: "Food", icon: null, color: null },
    };
    mockPrisma.transaction.create.mockResolvedValue(createdTransaction);

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 50,
        type: "EXPENSE",
        description: "Groceries",
        date: "2026-03-01",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(201);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe("txn-1");
    expect(json.data.amount).toBe(50);
    expect(json.data.category.name).toBe("Food");
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: -10,
        type: "INVALID",
        date: "2026-03-01",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 404 when category not found", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 50,
        type: "EXPENSE",
        date: "2026-03-01",
        categoryId: "nonexistent-cat",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("returns 404 when category belongs to a different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "other-user",
    });

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 50,
        type: "EXPENSE",
        date: "2026-03-01",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });
    mockPrisma.transaction.create.mockRejectedValue(new Error("DB error"));

    const request = new Request("http://localhost/api/v1/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: 50,
        type: "EXPENSE",
        date: "2026-03-01",
        categoryId: "cat-1",
      }),
    });

    const response = await POST(request);
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to create transaction");
  });
});

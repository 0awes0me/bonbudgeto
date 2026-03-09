import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    category: { findUnique: vi.fn() },
    transaction: { findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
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

describe("PUT /api/v1/transactions/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 200 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: -10, type: "INVALID" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 404 when transaction not found", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/transactions/nonexistent", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 200 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Transaction not found");
  });

  it("returns 404 when transaction belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "other-user",
      categoryId: "cat-1",
    });

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 200 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Transaction not found");
  });

  it("returns 404 when new category not found", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: "nonexistent-cat" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("validates category ownership when categoryId is provided", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-2",
      name: "Other Category",
      type: "EXPENSE",
      userId: "other-user",
    });

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId: "cat-2" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("updates transaction successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });

    const updatedTransaction = {
      id: "txn-1",
      amount: 200,
      type: "EXPENSE",
      description: "Updated groceries",
      date: "2026-03-01T00:00:00.000Z",
      userId: "user-1",
      categoryId: "cat-1",
      category: { id: "cat-1", name: "Food", icon: null, color: null },
    };
    mockPrisma.transaction.update.mockResolvedValue(updatedTransaction);

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 200, description: "Updated groceries" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.amount).toBe(200);
    expect(json.data.description).toBe("Updated groceries");
    expect(json.data.category.name).toBe("Food");
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });
    mockPrisma.transaction.update.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: 200 }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to update transaction");
  });
});

describe("DELETE /api/v1/transactions/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 404 when transaction not found", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/transactions/nonexistent", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Transaction not found");
  });

  it("returns 404 when transaction belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "other-user",
      categoryId: "cat-1",
    });

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Transaction not found");
  });

  it("deletes transaction successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });
    mockPrisma.transaction.delete.mockResolvedValue({ id: "txn-1" });

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe("txn-1");
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.transaction.findUnique.mockResolvedValue({
      id: "txn-1",
      amount: 100,
      type: "EXPENSE",
      userId: "user-1",
      categoryId: "cat-1",
    });
    mockPrisma.transaction.delete.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "txn-1" });
    const request = new Request("http://localhost/api/v1/transactions/txn-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to delete transaction");
  });
});

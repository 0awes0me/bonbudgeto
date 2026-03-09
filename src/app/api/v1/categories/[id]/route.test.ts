import { describe, it, expect, vi, beforeEach } from "vitest";

const { mockAuth, mockPrisma } = vi.hoisted(() => ({
  mockAuth: vi.fn(),
  mockPrisma: {
    category: { findUnique: vi.fn(), findFirst: vi.fn(), update: vi.fn(), delete: vi.fn() },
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

describe("PUT /api/v1/categories/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Updated Food" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 400 for invalid input", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "", type: "INVALID_TYPE" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.success).toBe(false);
    expect(json.error).toBeDefined();
  });

  it("returns 404 when category not found or belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/categories/nonexistent", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Updated" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("returns 404 when category belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "other-user",
    });

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Updated" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("returns 409 when updating would create duplicate name+type", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });
    mockPrisma.category.findFirst.mockResolvedValue({
      id: "cat-2",
      name: "Groceries",
      type: "EXPENSE",
      userId: "user-1",
    });

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Groceries" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(409);
    expect(json.success).toBe(false);
    expect(json.error).toBe("A category with this name and type already exists");
    expect(mockPrisma.category.findFirst).toHaveBeenCalledWith({
      where: {
        name: "Groceries",
        type: "EXPENSE",
        userId: "user-1",
        id: { not: "cat-1" },
      },
    });
  });

  it("updates category successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      icon: null,
      color: null,
      userId: "user-1",
    });
    mockPrisma.category.findFirst.mockResolvedValue(null);

    const updatedCategory = {
      id: "cat-1",
      name: "Groceries",
      type: "EXPENSE",
      icon: "cart",
      color: "#00ff00",
      userId: "user-1",
    };
    mockPrisma.category.update.mockResolvedValue(updatedCategory);

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Groceries", icon: "cart", color: "#00ff00" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data).toEqual(updatedCategory);
    expect(mockPrisma.category.update).toHaveBeenCalledWith({
      where: { id: "cat-1" },
      data: { name: "Groceries", icon: "cart", color: "#00ff00" },
    });
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });
    mockPrisma.category.findFirst.mockResolvedValue(null);
    mockPrisma.category.update.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Updated Food" }),
    });

    const response = await PUT(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to update category");
  });
});

describe("DELETE /api/v1/categories/[id]", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 401 when not authenticated", async () => {
    mockAuth.mockResolvedValue(null);

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Unauthorized");
  });

  it("returns 404 when category not found or belongs to different user", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue(null);

    const params = Promise.resolve({ id: "nonexistent" });
    const request = new Request("http://localhost/api/v1/categories/nonexistent", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(404);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Category not found");
  });

  it("deletes category successfully", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });
    mockPrisma.category.delete.mockResolvedValue({ id: "cat-1" });

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.data.id).toBe("cat-1");
  });

  it("returns 500 on database error", async () => {
    mockAuth.mockResolvedValue(authenticatedSession);
    mockPrisma.category.findUnique.mockResolvedValue({
      id: "cat-1",
      name: "Food",
      type: "EXPENSE",
      userId: "user-1",
    });
    mockPrisma.category.delete.mockRejectedValue(new Error("DB error"));

    const params = Promise.resolve({ id: "cat-1" });
    const request = new Request("http://localhost/api/v1/categories/cat-1", {
      method: "DELETE",
    });

    const response = await DELETE(request, { params });
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.success).toBe(false);
    expect(json.error).toBe("Failed to delete category");
  });
});

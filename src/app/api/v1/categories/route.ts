import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCategorySchema } from "@/lib/validations/category";
import type { ApiResponse, CategoryWithCounts } from "@/types";

export async function GET() {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const categories = await prisma.category.findMany({
      where: { userId: session.user.id },
      include: {
        _count: {
          select: {
            transactions: true,
            budgets: true,
          },
        },
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: categories,
    } satisfies ApiResponse<CategoryWithCounts[]>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch categories" } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const validated = createCategorySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const existing = await prisma.category.findFirst({
      where: {
        name: validated.data.name,
        type: validated.data.type,
        userId: session.user.id,
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A category with this name and type already exists" } satisfies ApiResponse<never>,
        { status: 409 }
      );
    }

    const category = await prisma.category.create({
      data: {
        ...validated.data,
        userId: session.user.id,
      },
    });

    return NextResponse.json(
      { success: true, data: category } satisfies ApiResponse<typeof category>,
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create category" } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createBudgetSchema } from "@/lib/validations/budget";
import { format } from "date-fns";
import type { ApiResponse, BudgetWithCategory } from "@/types";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month") ?? format(new Date(), "yyyy-MM");

    const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (!monthRegex.test(month)) {
      return NextResponse.json(
        { success: false, error: "Invalid month format. Use YYYY-MM." } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const startOfMonth = new Date(month + "-01");
    const startOfNextMonth = new Date(startOfMonth);
    startOfNextMonth.setMonth(startOfNextMonth.getMonth() + 1);

    const budgets = await prisma.budget.findMany({
      where: {
        userId: session.user.id,
        month,
      },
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
      orderBy: { category: { name: "asc" } },
    });

    const budgetsWithSpent: BudgetWithCategory[] = await Promise.all(
      budgets.map(async (budget) => {
        const result = await prisma.transaction.aggregate({
          where: {
            userId: session.user.id,
            categoryId: budget.categoryId,
            type: "EXPENSE",
            date: {
              gte: startOfMonth,
              lt: startOfNextMonth,
            },
          },
          _sum: {
            amount: true,
          },
        });

        return {
          id: budget.id,
          amount: budget.amount,
          month: budget.month,
          category: budget.category,
          spent: result._sum.amount ?? 0,
        };
      })
    );

    return NextResponse.json({
      success: true,
      data: budgetsWithSpent,
    } satisfies ApiResponse<BudgetWithCategory[]>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to fetch budgets" } satisfies ApiResponse<never>,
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
    const validated = createBudgetSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const existing = await prisma.budget.findFirst({
      where: {
        categoryId: validated.data.categoryId,
        month: validated.data.month,
        userId: session.user.id,
      },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: "A budget for this category and month already exists" } satisfies ApiResponse<never>,
        { status: 409 }
      );
    }

    const budget = await prisma.budget.create({
      data: {
        ...validated.data,
        userId: session.user.id,
      },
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

    return NextResponse.json(
      {
        success: true,
        data: { ...budget, spent: 0 },
      } satisfies ApiResponse<BudgetWithCategory>,
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to create budget" } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

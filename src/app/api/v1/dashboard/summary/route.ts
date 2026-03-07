import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import type {
  ApiResponse,
  DashboardSummary,
  CategoryBreakdown,
  BudgetStatus,
  TransactionWithCategory,
} from "@/types";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    const month = searchParams.get("month") ?? format(new Date(), "yyyy-MM");

    const monthRegex = /^\d{4}-(0[1-9]|1[0-2])$/;
    if (!monthRegex.test(month)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid month format. Use YYYY-MM.",
        } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const startOfMonth = new Date(month + "-01");
    const startOfNextMonth = new Date(startOfMonth);
    startOfNextMonth.setMonth(startOfNextMonth.getMonth() + 1);

    const userId = session.user.id;

    // Fetch all transactions for the month
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: {
          gte: startOfMonth,
          lt: startOfNextMonth,
        },
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            icon: true,
            color: true,
          },
        },
      },
      orderBy: { date: "desc" },
    });

    // Compute totalIncome and totalExpenses
    let totalIncome = 0;
    let totalExpenses = 0;
    for (const t of transactions) {
      if (t.type === "INCOME") {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
      }
    }
    const balance = totalIncome - totalExpenses;

    // Compute categoryBreakdown grouped by category and type
    const categoryMap = new Map<
      string,
      CategoryBreakdown
    >();
    for (const t of transactions) {
      const key = `${t.categoryId}-${t.type}`;
      const existing = categoryMap.get(key);
      if (existing) {
        existing.total += t.amount;
      } else {
        categoryMap.set(key, {
          categoryId: t.category.id,
          categoryName: t.category.name,
          categoryColor: t.category.color,
          total: t.amount,
          type: t.type as "INCOME" | "EXPENSE",
        });
      }
    }
    const categoryBreakdown: CategoryBreakdown[] = Array.from(
      categoryMap.values()
    );

    // Compute budgetStatus
    const budgets = await prisma.budget.findMany({
      where: {
        userId,
        month,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const budgetStatus: BudgetStatus[] = await Promise.all(
      budgets.map(async (budget) => {
        const result = await prisma.transaction.aggregate({
          where: {
            userId,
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

        const spent = result._sum.amount ?? 0;
        const percentage =
          budget.amount > 0
            ? Math.min(Math.round((spent / budget.amount) * 100), 100)
            : 0;

        return {
          budgetId: budget.id,
          categoryId: budget.categoryId,
          categoryName: budget.category.name,
          budgeted: budget.amount,
          spent,
          percentage,
        };
      })
    );

    // Recent transactions (last 5)
    const recentTransactions: TransactionWithCategory[] = transactions
      .slice(0, 5)
      .map((t) => ({
        id: t.id,
        amount: t.amount,
        type: t.type,
        description: t.description,
        date: t.date.toISOString(),
        createdAt: t.createdAt.toISOString(),
        category: {
          id: t.category.id,
          name: t.category.name,
          icon: t.category.icon,
          color: t.category.color,
        },
      }));

    const summary: DashboardSummary = {
      totalIncome,
      totalExpenses,
      balance,
      categoryBreakdown,
      budgetStatus,
      recentTransactions,
    };

    return NextResponse.json({
      success: true,
      data: summary,
    } satisfies ApiResponse<DashboardSummary>);
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch dashboard summary",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

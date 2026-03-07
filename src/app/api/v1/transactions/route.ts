import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  createTransactionSchema,
  transactionFilterSchema,
} from "@/lib/validations/transaction";
import type { ApiResponse } from "@/types";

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
    const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
    const limit = Math.min(
      100,
      Math.max(1, Number(searchParams.get("limit") ?? "20"))
    );

    const filterInput = {
      type: searchParams.get("type") ?? undefined,
      categoryId: searchParams.get("categoryId") ?? undefined,
      startDate: searchParams.get("startDate") ?? undefined,
      endDate: searchParams.get("endDate") ?? undefined,
    };

    const validated = transactionFilterSchema.safeParse(filterInput);
    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: validated.error.issues[0].message,
        } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const where: Record<string, unknown> = {
      userId: session.user.id,
    };

    if (validated.data.type) {
      where.type = validated.data.type;
    }

    if (validated.data.categoryId) {
      where.categoryId = validated.data.categoryId;
    }

    if (validated.data.startDate || validated.data.endDate) {
      const dateFilter: Record<string, Date> = {};
      if (validated.data.startDate) {
        dateFilter.gte = new Date(validated.data.startDate);
      }
      if (validated.data.endDate) {
        dateFilter.lte = new Date(validated.data.endDate);
      }
      where.date = dateFilter;
    }

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      data: { transactions, total, page, limit },
    } satisfies ApiResponse<{
      transactions: typeof transactions;
      total: number;
      page: number;
      limit: number;
    }>);
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch transactions",
      } satisfies ApiResponse<never>,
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
    const validated = createTransactionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: validated.error.issues[0].message,
        } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { id: validated.data.categoryId },
    });

    if (!category || category.userId !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Category not found",
        } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    const transaction = await prisma.transaction.create({
      data: {
        amount: validated.data.amount,
        type: validated.data.type,
        description: validated.data.description ?? null,
        date: new Date(validated.data.date),
        categoryId: validated.data.categoryId,
        userId: session.user.id,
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
    });

    return NextResponse.json(
      {
        success: true,
        data: transaction,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create transaction",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

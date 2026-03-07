import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateTransactionSchema } from "@/lib/validations/transaction";
import type { ApiResponse } from "@/types";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const validated = updateTransactionSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          success: false,
          error: validated.error.issues[0].message,
        } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction not found",
        } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    if (validated.data.categoryId) {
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
    }

    const updateData: Record<string, unknown> = { ...validated.data };
    if (validated.data.date) {
      updateData.date = new Date(validated.data.date);
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({
      success: true,
      data: transaction,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update transaction",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const { id } = await params;

    const existing = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Transaction not found",
        } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    await prisma.transaction.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: { id },
    } satisfies ApiResponse<{ id: string }>);
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete transaction",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

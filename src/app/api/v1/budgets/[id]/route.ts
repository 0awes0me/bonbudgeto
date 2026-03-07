import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateBudgetSchema } from "@/lib/validations/budget";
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
    const validated = updateBudgetSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const existing = await prisma.budget.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Budget not found" } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    const budget = await prisma.budget.update({
      where: { id },
      data: validated.data,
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

    return NextResponse.json({
      success: true,
      data: budget,
    } satisfies ApiResponse<typeof budget>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update budget" } satisfies ApiResponse<never>,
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

    const existing = await prisma.budget.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Budget not found" } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    await prisma.budget.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: { id },
    } satisfies ApiResponse<{ id: string }>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to delete budget" } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

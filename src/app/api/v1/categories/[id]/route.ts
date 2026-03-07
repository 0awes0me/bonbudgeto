import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateCategorySchema } from "@/lib/validations/category";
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
    const validated = updateCategorySchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { success: false, error: validated.error.issues[0].message } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Category not found" } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    if (validated.data.name || validated.data.type) {
      const duplicate = await prisma.category.findFirst({
        where: {
          name: validated.data.name ?? existing.name,
          type: validated.data.type ?? existing.type,
          userId: session.user.id,
          id: { not: id },
        },
      });

      if (duplicate) {
        return NextResponse.json(
          { success: false, error: "A category with this name and type already exists" } satisfies ApiResponse<never>,
          { status: 409 }
        );
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: validated.data,
    });

    return NextResponse.json({
      success: true,
      data: category,
    } satisfies ApiResponse<typeof category>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to update category" } satisfies ApiResponse<never>,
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

    const existing = await prisma.category.findUnique({
      where: { id },
    });

    if (!existing || existing.userId !== session.user.id) {
      return NextResponse.json(
        { success: false, error: "Category not found" } satisfies ApiResponse<never>,
        { status: 404 }
      );
    }

    await prisma.category.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      data: { id },
    } satisfies ApiResponse<{ id: string }>);
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to delete category" } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

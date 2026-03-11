import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { decrypt, encrypt } from "@/lib/crypto";
import { logError } from "@/lib/logger";
import {
  type UserSettingsUpdateInput,
  userSettingsUpdateSchema,
} from "@/lib/validations";
import type { ApiResponse, UserSettingsDTO, RecurringIncome } from "@/types";

function toDto(settings: {
  budgetResetDay: number | null;
  recurringIncomesJson: unknown | null;
  geminiApiKeyEncrypted: string | null;
}): UserSettingsDTO {
  let recurringIncomes: RecurringIncome[] = [];

  if (settings.recurringIncomesJson) {
    try {
      const parsed = settings.recurringIncomesJson as unknown;
      if (Array.isArray(parsed)) {
        recurringIncomes = parsed as RecurringIncome[];
      }
    } catch {
      recurringIncomes = [];
    }
  }

  return {
    budgetResetDay: settings.budgetResetDay ?? null,
    recurringIncomes,
    hasGeminiApiKey: !!settings.geminiApiKeyEncrypted,
  };
}

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const existing = await prisma.userSettings.findUnique({
      where: { userId: session.user.id },
    });

    if (!existing) {
      const created = await prisma.userSettings.create({
        data: {
          userId: session.user.id,
          budgetResetDay: null,
          recurringIncomesJson: [],
          geminiApiKeyEncrypted: null,
        },
      });

      return NextResponse.json(
        {
          success: true,
          data: toDto({
            budgetResetDay: created.budgetResetDay,
            recurringIncomesJson: created.recurringIncomesJson,
            geminiApiKeyEncrypted: created.geminiApiKeyEncrypted,
          }),
        } satisfies ApiResponse<UserSettingsDTO>,
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: toDto({
          budgetResetDay: existing.budgetResetDay,
          recurringIncomesJson: existing.recurringIncomesJson,
          geminiApiKeyEncrypted: existing.geminiApiKeyEncrypted,
        }),
      } satisfies ApiResponse<UserSettingsDTO>,
      { status: 200 }
    );
  } catch (error) {
    logError("Failed to fetch settings", error, {
      route: "GET /api/v1/settings",
      userId: session.user.id,
    });
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch settings",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" } satisfies ApiResponse<never>,
      { status: 401 }
    );
  }

  try {
    const json = (await request.json()) as unknown;

    const parsed = userSettingsUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: parsed.error.issues[0]?.message ?? "Validation failed",
        } satisfies ApiResponse<never>,
        { status: 400 }
      );
    }

    const data = parsed.data as UserSettingsUpdateInput;

    let geminiEncrypted: string | null | undefined;
    if ("geminiApiKey" in data) {
      if (data.geminiApiKey) {
        geminiEncrypted = encrypt(data.geminiApiKey);
      } else {
        geminiEncrypted = null;
      }
    }

    const updated = await prisma.userSettings.upsert({
      where: { userId: session.user.id },
      create: {
        userId: session.user.id,
        budgetResetDay: data.budgetResetDay ?? null,
        recurringIncomesJson: data.recurringIncomes ?? [],
        geminiApiKeyEncrypted:
          geminiEncrypted !== undefined ? geminiEncrypted : null,
      },
      update: {
        budgetResetDay:
          data.budgetResetDay !== undefined
            ? data.budgetResetDay
            : undefined,
        recurringIncomesJson:
          data.recurringIncomes !== undefined
            ? data.recurringIncomes
            : undefined,
        geminiApiKeyEncrypted: geminiEncrypted,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: toDto({
          budgetResetDay: updated.budgetResetDay,
          recurringIncomesJson: updated.recurringIncomesJson,
          geminiApiKeyEncrypted: updated.geminiApiKeyEncrypted,
        }),
      } satisfies ApiResponse<UserSettingsDTO>,
      { status: 200 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes("GEMINI_KEY_ENCRYPTION_SECRET")
    ) {
      logError("Encryption secret is not configured", error, {
        route: "PUT /api/v1/settings",
        userId: session.user.id,
      });
      return NextResponse.json(
        {
          success: false,
          error: "Server encryption secret is not configured",
        } satisfies ApiResponse<never>,
        { status: 500 }
      );
    }

    logError("Failed to update settings", error, {
      route: "PUT /api/v1/settings",
      userId: session.user.id,
    });

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update settings",
      } satisfies ApiResponse<never>,
      { status: 500 }
    );
  }
}


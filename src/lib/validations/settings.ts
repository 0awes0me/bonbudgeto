import { z } from "zod";

export const recurringIncomeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1, "Name is required"),
  amount: z.number().positive("Amount must be greater than 0"),
  dayOfMonth: z
    .number()
    .int("Day of month must be an integer")
    .min(1, "Day of month must be between 1 and 31")
    .max(31, "Day of month must be between 1 and 31"),
});

export const userSettingsUpdateSchema = z.object({
  budgetResetDay: z
    .number()
    .int("Budget reset day must be an integer")
    .min(1, "Budget reset day must be between 1 and 31")
    .max(31, "Budget reset day must be between 1 and 31")
    .optional(),
  recurringIncomes: z.array(recurringIncomeSchema).optional(),
  geminiApiKey: z
    .string()
    .min(1, "Gemini API key cannot be empty")
    .or(z.literal("").transform(() => null))
    .or(z.null())
    .optional(),
});

export type RecurringIncomeInput = z.infer<typeof recurringIncomeSchema>;

export type UserSettingsUpdateInput = z.infer<typeof userSettingsUpdateSchema>;


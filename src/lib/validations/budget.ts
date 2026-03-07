import { z } from "zod";

export const createBudgetSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Month must be in YYYY-MM format"),
  categoryId: z.string(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;

export const updateBudgetSchema = z.object({
  amount: z.number().positive("Amount must be a positive number").optional(),
});

export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;

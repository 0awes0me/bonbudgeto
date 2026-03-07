import { z } from "zod";

const transactionType = z.enum(["INCOME", "EXPENSE"]);

export const createTransactionSchema = z.object({
  amount: z.number().positive("Amount must be a positive number"),
  type: transactionType,
  description: z.string().optional(),
  date: z.union([z.string(), z.date()]),
  categoryId: z.string(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;

export const updateTransactionSchema = createTransactionSchema.partial();

export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;

export const transactionFilterSchema = z.object({
  type: transactionType.optional(),
  categoryId: z.string().optional(),
  startDate: z.union([z.string(), z.date()]).optional(),
  endDate: z.union([z.string(), z.date()]).optional(),
});

export type TransactionFilterInput = z.infer<typeof transactionFilterSchema>;

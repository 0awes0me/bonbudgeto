// API response wrapper
export type ApiResponse<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
};

// Transaction type enum
export const TransactionType = {
  INCOME: "INCOME",
  EXPENSE: "EXPENSE",
} as const;
export type TransactionType = (typeof TransactionType)[keyof typeof TransactionType];

// Dashboard summary types
export type DashboardSummary = {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  categoryBreakdown: CategoryBreakdown[];
  budgetStatus: BudgetStatus[];
  recentTransactions: TransactionWithCategory[];
};

export type CategoryBreakdown = {
  categoryId: string;
  categoryName: string;
  categoryColor: string | null;
  total: number;
  type: TransactionType;
};

export type BudgetStatus = {
  budgetId: string;
  categoryId: string;
  categoryName: string;
  budgeted: number;
  spent: number;
  percentage: number;
};

export type TransactionWithCategory = {
  id: string;
  amount: number;
  type: string;
  description: string | null;
  date: string;
  createdAt: string;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
  };
};

export type CategoryWithCounts = {
  id: string;
  name: string;
  type: string;
  icon: string | null;
  color: string | null;
  _count: {
    transactions: number;
    budgets: number;
  };
};

export type BudgetWithCategory = {
  id: string;
  amount: number;
  month: string;
  category: {
    id: string;
    name: string;
    icon: string | null;
    color: string | null;
    type: string;
  };
  spent: number;
};

export type RecurringIncome = {
  id: string;
  name: string;
  amount: number;
  dayOfMonth: number;
};

export type UserSettingsDTO = {
  budgetResetDay: number | null;
  recurringIncomes: RecurringIncome[];
  hasGeminiApiKey: boolean;
};

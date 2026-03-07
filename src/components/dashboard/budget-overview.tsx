"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { BudgetStatus } from "@/types";

type BudgetOverviewProps = {
  budgetStatus: BudgetStatus[];
};

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getProgressColor(percentage: number): string {
  if (percentage > 90) return "bg-red-500";
  if (percentage >= 75) return "bg-yellow-500";
  return "bg-green-500";
}

export function BudgetOverview({ budgetStatus }: BudgetOverviewProps) {
  if (budgetStatus.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Budget Status</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="py-4 text-center text-sm text-muted-foreground">
            No budgets set for this month.
          </p>
        </CardContent>
      </Card>
    );
  }

  // Show top budgets sorted by percentage spent (highest first)
  const sortedBudgets = [...budgetStatus].sort(
    (a, b) => b.percentage - a.percentage
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Budget Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedBudgets.slice(0, 5).map((budget) => {
          const progressColor = getProgressColor(budget.percentage);

          return (
            <div key={budget.budgetId} className="space-y-2">
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium">
                  {budget.categoryName}
                </span>
                <span
                  className={cn(
                    "text-xs font-medium",
                    budget.percentage > 90
                      ? "text-red-500"
                      : budget.percentage >= 75
                        ? "text-yellow-600"
                        : "text-green-600"
                  )}
                >
                  {budget.percentage}%
                </span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className={cn("h-full rounded-full transition-all", progressColor)}
                  style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {formatCurrency(budget.spent)} / {formatCurrency(budget.budgeted)}
              </p>
            </div>
          );
        })}
        <div className="pt-1">
          <Link
            href="/budgets"
            className="inline-flex w-full items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            View all budgets
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

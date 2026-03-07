"use client";

import { TrendingUp, TrendingDown, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";

type SummaryCardsProps = {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
};

function formatCurrency(amount: number): string {
  return `$${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function SummaryCards({
  totalIncome,
  totalExpenses,
  balance,
}: SummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card size="sm">
        <CardContent className="pt-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-green-600" />
            <p className="text-xs font-medium text-muted-foreground">
              Total Income
            </p>
          </div>
          <p className="mt-1 text-2xl font-bold text-green-600">
            {formatCurrency(totalIncome)}
          </p>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardContent className="pt-1">
          <div className="flex items-center gap-2">
            <TrendingDown className="size-4 text-red-500" />
            <p className="text-xs font-medium text-muted-foreground">
              Total Expenses
            </p>
          </div>
          <p className="mt-1 text-2xl font-bold text-red-500">
            {formatCurrency(totalExpenses)}
          </p>
        </CardContent>
      </Card>

      <Card size="sm">
        <CardContent className="pt-1">
          <div className="flex items-center gap-2">
            <Wallet
              className={cn(
                "size-4",
                balance >= 0 ? "text-green-600" : "text-red-500"
              )}
            />
            <p className="text-xs font-medium text-muted-foreground">
              Balance
            </p>
          </div>
          <p
            className={cn(
              "mt-1 text-2xl font-bold",
              balance >= 0 ? "text-green-600" : "text-red-500"
            )}
          >
            {formatCurrency(balance)}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

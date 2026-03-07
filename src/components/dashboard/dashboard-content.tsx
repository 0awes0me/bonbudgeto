"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { format, parse, addMonths, subMonths } from "date-fns";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import type { ApiResponse, DashboardSummary } from "@/types";
import { Button } from "@/components/ui/button";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { BudgetOverview } from "@/components/dashboard/budget-overview";

export function DashboardContent() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(
    format(new Date(), "yyyy-MM")
  );

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/v1/dashboard/summary?month=${currentMonth}`
      );
      const result: ApiResponse<DashboardSummary> = await response.json();

      if (result.success) {
        setSummary(result.data);
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  function handlePreviousMonth() {
    const date = parse(currentMonth, "yyyy-MM", new Date());
    setCurrentMonth(format(subMonths(date, 1), "yyyy-MM"));
  }

  function handleNextMonth() {
    const date = parse(currentMonth, "yyyy-MM", new Date());
    setCurrentMonth(format(addMonths(date, 1), "yyyy-MM"));
  }

  const displayMonth = format(
    parse(currentMonth, "yyyy-MM", new Date()),
    "MMMM yyyy"
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview of your financial activity.
        </p>
      </div>

      {/* Month selector */}
      <div className="flex items-center justify-center gap-4">
        <Button variant="outline" size="icon" onClick={handlePreviousMonth}>
          <ChevronLeft className="size-4" />
          <span className="sr-only">Previous month</span>
        </Button>
        <span className="min-w-[10rem] text-center text-lg font-semibold">
          {displayMonth}
        </span>
        <Button variant="outline" size="icon" onClick={handleNextMonth}>
          <ChevronRight className="size-4" />
          <span className="sr-only">Next month</span>
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : summary ? (
        <>
          {/* Summary cards */}
          <SummaryCards
            totalIncome={summary.totalIncome}
            totalExpenses={summary.totalExpenses}
            balance={summary.balance}
          />

          {/* Two-column layout: charts left, transactions + budgets right */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <SpendingChart categoryBreakdown={summary.categoryBreakdown} />
              <CategoryPieChart
                categoryBreakdown={summary.categoryBreakdown}
              />
            </div>
            <div className="space-y-6">
              <RecentTransactions
                transactions={summary.recentTransactions}
              />
              <BudgetOverview budgetStatus={summary.budgetStatus} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-muted-foreground">
            Unable to load dashboard data.
          </p>
        </div>
      )}
    </div>
  );
}

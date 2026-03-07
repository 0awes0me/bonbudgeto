"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { format, parse, addMonths, subMonths } from "date-fns";
import Link from "next/link";
import { ChevronLeft, ChevronRight, AlertCircle, RefreshCw, LayoutDashboard } from "lucide-react";
import type { ApiResponse, DashboardSummary } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { SummaryCards } from "@/components/dashboard/summary-cards";
import { SpendingChart } from "@/components/dashboard/spending-chart";
import { CategoryPieChart } from "@/components/dashboard/category-pie-chart";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { BudgetOverview } from "@/components/dashboard/budget-overview";

export function DashboardContent() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(
    format(new Date(), "yyyy-MM")
  );

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        `/api/v1/dashboard/summary?month=${currentMonth}`
      );
      const result: ApiResponse<DashboardSummary> = await response.json();

      if (result.success) {
        setSummary(result.data);
      } else {
        setError(result.error ?? "Failed to load dashboard data");
        toast.error(result.error);
      }
    } catch {
      setError("Failed to load dashboard data. Please check your connection and try again.");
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
        <>
          {/* Skeleton summary cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="pt-4">
                  <Skeleton className="mb-2 h-4 w-24" />
                  <Skeleton className="h-8 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
          {/* Skeleton chart and list area */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-6">
              <Card>
                <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
                <CardContent><Skeleton className="h-[300px] w-full" /></CardContent>
              </Card>
              <Card>
                <CardHeader><Skeleton className="h-5 w-44" /></CardHeader>
                <CardContent><Skeleton className="h-[300px] w-full" /></CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card>
                <CardHeader><Skeleton className="h-5 w-40" /></CardHeader>
                <CardContent className="space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                      <Skeleton className="h-4 w-16" />
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><Skeleton className="h-5 w-32" /></CardHeader>
                <CardContent className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-24" />
                        <Skeleton className="h-4 w-10" />
                      </div>
                      <Skeleton className="h-2 w-full rounded-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      ) : error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="size-10 text-muted-foreground" />
            <p className="mt-4 text-sm font-medium">Something went wrong</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" className="mt-4" onClick={fetchSummary}>
              <RefreshCw className="size-4" data-icon="inline-start" />
              Retry
            </Button>
          </CardContent>
        </Card>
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
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <LayoutDashboard className="size-10 text-muted-foreground" />
            <p className="mt-4 text-sm font-medium">Welcome!</p>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Start by adding some categories and transactions.
            </p>
            <Link
              href="/categories"
              className="mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Get Started
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

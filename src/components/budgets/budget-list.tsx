"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { format, parse, addMonths, subMonths } from "date-fns";
import {
  Plus,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  PiggyBank,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ApiResponse, BudgetWithCategory } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@/components/ui/card";
import {
  Progress,
  ProgressTrack,
  ProgressIndicator,
} from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BudgetDialog } from "@/components/budgets/budget-dialog";

export function BudgetList() {
  const [budgets, setBudgets] = useState<BudgetWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(
    format(new Date(), "yyyy-MM")
  );
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetWithCategory | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<BudgetWithCategory | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const fetchBudgets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`/api/v1/budgets?month=${currentMonth}`);
      const result: ApiResponse<BudgetWithCategory[]> = await response.json();

      if (result.success) {
        setBudgets(result.data);
      } else {
        setError(result.error ?? "Failed to load budgets");
        toast.error(result.error);
      }
    } catch {
      setError("Failed to load budgets. Please check your connection and try again.");
      toast.error("Failed to load budgets");
    } finally {
      setLoading(false);
    }
  }, [currentMonth]);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  function handlePreviousMonth() {
    const date = parse(currentMonth, "yyyy-MM", new Date());
    setCurrentMonth(format(subMonths(date, 1), "yyyy-MM"));
  }

  function handleNextMonth() {
    const date = parse(currentMonth, "yyyy-MM", new Date());
    setCurrentMonth(format(addMonths(date, 1), "yyyy-MM"));
  }

  function handleAdd() {
    setEditingBudget(null);
    setDialogOpen(true);
  }

  function handleEdit(budget: BudgetWithCategory) {
    setEditingBudget(budget);
    setDialogOpen(true);
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    try {
      setDeleting(true);
      const response = await fetch(`/api/v1/budgets/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (result.success) {
        toast.success("Budget deleted successfully");
        setDeleteTarget(null);
        fetchBudgets();
      } else {
        toast.error(result.error ?? "Failed to delete budget");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setDeleting(false);
    }
  }

  function getPercentage(spent: number, budgeted: number): number {
    if (budgeted <= 0) return 0;
    return Math.min((spent / budgeted) * 100, 100);
  }

  function getProgressColor(percentage: number): string {
    if (percentage > 90) return "bg-red-500";
    if (percentage >= 75) return "bg-yellow-500";
    return "bg-green-500";
  }

  const displayMonth = format(
    parse(currentMonth, "yyyy-MM", new Date()),
    "MMMM yyyy"
  );

  const totalBudgeted = budgets.reduce((sum, b) => sum + b.amount, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
            <p className="text-sm text-muted-foreground">
              Track your spending limits by category.
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} size="sm">
              <CardContent className="pt-1">
                <Skeleton className="mb-2 h-3 w-20" />
                <Skeleton className="h-7 w-28" />
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} size="sm">
              <CardHeader>
                <CardTitle><Skeleton className="h-5 w-32" /></CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-2 w-full rounded-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Budgets</h1>
          <p className="text-sm text-muted-foreground">
            Track your spending limits by category.
          </p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="size-4" data-icon="inline-start" />
          Add Budget
        </Button>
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

      {/* Summary */}
      {budgets.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card size="sm">
            <CardContent className="pt-1">
              <p className="text-xs font-medium text-muted-foreground">
                Total Budgeted
              </p>
              <p className="text-2xl font-bold">
                ${totalBudgeted.toFixed(2)}
              </p>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardContent className="pt-1">
              <p className="text-xs font-medium text-muted-foreground">
                Total Spent
              </p>
              <p className="text-2xl font-bold">
                ${totalSpent.toFixed(2)}
              </p>
            </CardContent>
          </Card>
          <Card size="sm">
            <CardContent className="pt-1">
              <p className="text-xs font-medium text-muted-foreground">
                Remaining
              </p>
              <p
                className={cn(
                  "text-2xl font-bold",
                  totalRemaining < 0 ? "text-red-500" : "text-green-600"
                )}
              >
                ${totalRemaining.toFixed(2)}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Budget cards */}
      {error ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="size-10 text-muted-foreground" />
            <p className="mt-4 text-sm font-medium">Something went wrong</p>
            <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" className="mt-4" onClick={fetchBudgets}>
              <RefreshCw className="size-4" data-icon="inline-start" />
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : budgets.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <PiggyBank className="size-10 text-muted-foreground" />
            <p className="mt-4 text-sm font-medium">No budgets set for this month</p>
            <p className="mt-1 text-center text-sm text-muted-foreground">
              Create a budget to track your spending.
            </p>
            <Button variant="outline" className="mt-4" onClick={handleAdd}>
              <Plus className="size-4" data-icon="inline-start" />
              Create your first budget
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {budgets.map((budget) => {
            const percentage = getPercentage(budget.spent, budget.amount);
            const progressColor = getProgressColor(percentage);

            return (
              <Card key={budget.id} size="sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {budget.category.icon && (
                      <span className="text-lg">{budget.category.icon}</span>
                    )}
                    {budget.category.color && (
                      <span
                        className="inline-block size-3 shrink-0 rounded-full"
                        style={{ backgroundColor: budget.category.color }}
                      />
                    )}
                    <span className="truncate">{budget.category.name}</span>
                  </CardTitle>
                  <CardAction>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => handleEdit(budget)}
                      >
                        <Pencil className="size-3.5" />
                        <span className="sr-only">Edit</span>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => setDeleteTarget(budget)}
                      >
                        <Trash2 className="size-3.5" />
                        <span className="sr-only">Delete</span>
                      </Button>
                    </div>
                  </CardAction>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-medium">
                      ${budget.spent.toFixed(2)}{" "}
                      <span className="text-muted-foreground">
                        / ${budget.amount.toFixed(2)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "text-xs font-medium",
                        percentage > 90
                          ? "text-red-500"
                          : percentage >= 75
                            ? "text-yellow-600"
                            : "text-green-600"
                      )}
                    >
                      {percentage.toFixed(0)}%
                    </span>
                  </div>
                  <Progress value={percentage}>
                    <ProgressTrack>
                      <ProgressIndicator className={progressColor} />
                    </ProgressTrack>
                  </Progress>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <BudgetDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        budget={editingBudget}
        onSuccess={fetchBudgets}
      />

      {/* Delete confirmation dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Budget</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the budget for &quot;
              {deleteTarget?.category.name}&quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

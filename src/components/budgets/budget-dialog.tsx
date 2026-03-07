"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  createBudgetSchema,
  updateBudgetSchema,
  type CreateBudgetInput,
  type UpdateBudgetInput,
} from "@/lib/validations/budget";
import type { ApiResponse, BudgetWithCategory, CategoryWithCounts } from "@/types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface BudgetDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget?: BudgetWithCategory | null;
  onSuccess: () => void;
}

export function BudgetDialog({
  open,
  onOpenChange,
  budget,
  onSuccess,
}: BudgetDialogProps) {
  const isEditing = !!budget;
  const [categories, setCategories] = useState<CategoryWithCounts[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(false);

  const createForm = useForm<CreateBudgetInput>({
    resolver: zodResolver(createBudgetSchema),
    defaultValues: {
      amount: 0,
      month: format(new Date(), "yyyy-MM"),
      categoryId: "",
    },
  });

  const editForm = useForm<UpdateBudgetInput>({
    resolver: zodResolver(updateBudgetSchema),
    defaultValues: {
      amount: budget?.amount ?? 0,
    },
  });

  useEffect(() => {
    if (!open) return;

    if (isEditing) {
      editForm.reset({ amount: budget.amount });
    } else {
      createForm.reset({
        amount: 0,
        month: format(new Date(), "yyyy-MM"),
        categoryId: "",
      });
      fetchCategories();
    }
  }, [open, isEditing, budget]); // eslint-disable-line react-hooks/exhaustive-deps

  async function fetchCategories() {
    try {
      setLoadingCategories(true);
      const response = await fetch("/api/v1/categories");
      const result: ApiResponse<CategoryWithCounts[]> = await response.json();

      if (result.success) {
        const expenseCategories = result.data.filter(
          (cat) => cat.type === "EXPENSE"
        );
        setCategories(expenseCategories);
      }
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoadingCategories(false);
    }
  }

  async function onCreateSubmit(data: CreateBudgetInput) {
    try {
      const response = await fetch("/api/v1/budgets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error ?? "Something went wrong");
        return;
      }

      toast.success("Budget created successfully");
      createForm.reset();
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("An unexpected error occurred");
    }
  }

  async function onEditSubmit(data: UpdateBudgetInput) {
    if (!budget) return;

    try {
      const response = await fetch(`/api/v1/budgets/${budget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error ?? "Something went wrong");
        return;
      }

      toast.success("Budget updated successfully");
      editForm.reset();
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("An unexpected error occurred");
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      if (isEditing) {
        editForm.reset({ amount: budget?.amount ?? 0 });
      } else {
        createForm.reset();
      }
    }
    onOpenChange(nextOpen);
  }

  const categoryValue = createForm.watch("categoryId");

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Budget" : "Add Budget"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the budget amount below."
              : "Set a spending limit for a category this month."}
          </DialogDescription>
        </DialogHeader>

        {isEditing ? (
          <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Input
                value={budget.category.name}
                disabled
              />
            </div>

            <div className="grid gap-2">
              <Label>Month</Label>
              <Input
                value={budget.month}
                disabled
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="edit-amount">Amount</Label>
              <Input
                id="edit-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                {...editForm.register("amount", { valueAsNumber: true })}
                aria-invalid={!!editForm.formState.errors.amount}
              />
              {editForm.formState.errors.amount && (
                <p className="text-xs text-destructive">
                  {editForm.formState.errors.amount.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button type="submit" disabled={editForm.formState.isSubmitting}>
                {editForm.formState.isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="grid gap-4">
            <div className="grid gap-2">
              <Label>Category</Label>
              <Select
                value={categoryValue}
                onValueChange={(val) => {
                  if (val) createForm.setValue("categoryId", val);
                }}
                disabled={loadingCategories}
              >
                <SelectTrigger className="w-full">
                  <SelectValue
                    placeholder={
                      loadingCategories ? "Loading..." : "Select a category"
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      <span className="flex items-center gap-2">
                        {cat.icon && <span>{cat.icon}</span>}
                        {cat.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {createForm.formState.errors.categoryId && (
                <p className="text-xs text-destructive">
                  {createForm.formState.errors.categoryId.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="create-amount">Amount</Label>
              <Input
                id="create-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                {...createForm.register("amount", { valueAsNumber: true })}
                aria-invalid={!!createForm.formState.errors.amount}
              />
              {createForm.formState.errors.amount && (
                <p className="text-xs text-destructive">
                  {createForm.formState.errors.amount.message}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="create-month">Month</Label>
              <Input
                id="create-month"
                placeholder="YYYY-MM"
                {...createForm.register("month")}
                aria-invalid={!!createForm.formState.errors.month}
              />
              {createForm.formState.errors.month && (
                <p className="text-xs text-destructive">
                  {createForm.formState.errors.month.message}
                </p>
              )}
            </div>

            <DialogFooter>
              <Button type="submit" disabled={createForm.formState.isSubmitting}>
                {createForm.formState.isSubmitting
                  ? "Creating..."
                  : "Create Budget"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

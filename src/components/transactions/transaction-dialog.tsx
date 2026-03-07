"use client";

import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import {
  createTransactionSchema,
  type CreateTransactionInput,
} from "@/lib/validations/transaction";
import type {
  ApiResponse,
  CategoryWithCounts,
  TransactionWithCategory,
} from "@/types";
import { cn } from "@/lib/utils";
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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface TransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: TransactionWithCategory | null;
  onSuccess: () => void;
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: TransactionDialogProps) {
  const isEditing = !!transaction;
  const [categories, setCategories] = useState<CategoryWithCounts[]>([]);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateTransactionInput>({
    resolver: zodResolver(createTransactionSchema),
    defaultValues: {
      amount: transaction?.amount ?? (undefined as unknown as number),
      type: (transaction?.type as "INCOME" | "EXPENSE") ?? "EXPENSE",
      description: transaction?.description ?? "",
      date: transaction?.date
        ? new Date(transaction.date).toISOString()
        : new Date().toISOString(),
      categoryId: transaction?.category?.id ?? "",
    },
  });

  const typeValue = watch("type");
  const dateValue = watch("date");
  const categoryIdValue = watch("categoryId");

  const fetchCategories = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/categories");
      const result: ApiResponse<CategoryWithCounts[]> = await response.json();
      if (result.success) {
        setCategories(result.data);
      }
    } catch {
      // Categories will remain empty; the user can retry by reopening the dialog
    }
  }, []);

  useEffect(() => {
    if (open) {
      fetchCategories();
    }
  }, [open, fetchCategories]);

  const filteredCategories = categories.filter(
    (cat) => cat.type === typeValue
  );

  // Reset categoryId when type changes and current category doesn't match
  useEffect(() => {
    if (!categoryIdValue) return;
    const currentCategoryMatchesType = categories.some(
      (cat) => cat.id === categoryIdValue && cat.type === typeValue
    );
    if (!currentCategoryMatchesType) {
      setValue("categoryId", "");
    }
  }, [typeValue, categoryIdValue, categories, setValue]);

  async function onSubmit(data: CreateTransactionInput) {
    try {
      const url = isEditing
        ? `/api/v1/transactions/${transaction.id}`
        : "/api/v1/transactions";
      const method = isEditing ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          date: new Date(data.date).toISOString(),
        }),
      });

      const result = await response.json();

      if (!result.success) {
        toast.error(result.error ?? "Something went wrong");
        return;
      }

      toast.success(
        isEditing
          ? "Transaction updated successfully"
          : "Transaction created successfully"
      );
      reset();
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("An unexpected error occurred");
    }
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      reset({
        amount: transaction?.amount ?? (undefined as unknown as number),
        type: (transaction?.type as "INCOME" | "EXPENSE") ?? "EXPENSE",
        description: transaction?.description ?? "",
        date: transaction?.date
          ? new Date(transaction.date).toISOString()
          : new Date().toISOString(),
        categoryId: transaction?.category?.id ?? "",
      });
    }
    onOpenChange(nextOpen);
  }

  const selectedDate = dateValue ? new Date(dateValue) : new Date();

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Transaction" : "Add Transaction"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the transaction details below."
              : "Record a new income or expense transaction."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              {...register("amount", { valueAsNumber: true })}
              aria-invalid={!!errors.amount}
            />
            {errors.amount && (
              <p className="text-xs text-destructive">
                {errors.amount.message}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Type</Label>
            <Select
              value={typeValue}
              onValueChange={(val) => {
                if (val) setValue("type", val as "INCOME" | "EXPENSE");
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="INCOME">Income</SelectItem>
                <SelectItem value="EXPENSE">Expense</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-xs text-destructive">{errors.type.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="e.g. Grocery shopping"
              {...register("description")}
            />
            {errors.description && (
              <p className="text-xs text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Date</Label>
            <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
              <PopoverTrigger
                render={
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !dateValue && "text-muted-foreground"
                    )}
                  />
                }
              >
                <CalendarIcon className="size-4" data-icon="inline-start" />
                {dateValue
                  ? format(selectedDate, "MMM d, yyyy")
                  : "Pick a date"}
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => {
                    if (date) {
                      setValue("date", date.toISOString());
                      setDatePickerOpen(false);
                    }
                  }}
                  defaultMonth={selectedDate}
                />
              </PopoverContent>
            </Popover>
            {errors.date && (
              <p className="text-xs text-destructive">{errors.date.message}</p>
            )}
          </div>

          <div className="grid gap-2">
            <Label>Category</Label>
            <Select
              value={categoryIdValue}
              onValueChange={(val) => {
                if (val) setValue("categoryId", val);
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.length === 0 ? (
                  <SelectItem value="__none" disabled>
                    No {typeValue.toLowerCase()} categories
                  </SelectItem>
                ) : (
                  filteredCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.icon && (
                        <span className="mr-1">{cat.icon}</span>
                      )}
                      {cat.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="text-xs text-destructive">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Create Transaction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

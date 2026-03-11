"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { ApiResponse, RecurringIncome, UserSettingsDTO } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2 } from "lucide-react";

type SettingsState = {
  budgetResetDay: number | null;
  recurringIncomes: RecurringIncome[];
  geminiApiKey: string;
  hasGeminiApiKey: boolean;
};

function generateId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function UserSettingsForm() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [state, setState] = useState<SettingsState>({
    budgetResetDay: null,
    recurringIncomes: [],
    geminiApiKey: "",
    hasGeminiApiKey: false,
  });

  useEffect(() => {
    async function fetchSettings() {
      try {
        setLoading(true);
        const res = await fetch("/api/v1/settings");
        const json: ApiResponse<UserSettingsDTO> = await res.json();

        if (!json.success) {
          toast.error(json.error ?? "Failed to load settings");
          return;
        }

        setState({
          budgetResetDay: json.data.budgetResetDay,
          recurringIncomes: json.data.recurringIncomes,
          geminiApiKey: "",
          hasGeminiApiKey: json.data.hasGeminiApiKey,
        });
      } catch {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  function handleAddRecurringIncome() {
    setState((prev) => ({
      ...prev,
      recurringIncomes: [
        ...prev.recurringIncomes,
        {
          id: generateId(),
          name: "",
          amount: 0,
          dayOfMonth: 1,
        },
      ],
    }));
  }

  function handleRecurringIncomeChange(
    id: string,
    field: keyof RecurringIncome,
    value: string
  ) {
    setState((prev) => ({
      ...prev,
      recurringIncomes: prev.recurringIncomes.map((income) =>
        income.id === id
          ? {
              ...income,
              [field]:
                field === "amount" || field === "dayOfMonth"
                  ? Number(value) || 0
                  : value,
            }
          : income
      ),
    }));
  }

  function handleRemoveRecurringIncome(id: string) {
    setState((prev) => ({
      ...prev,
      recurringIncomes: prev.recurringIncomes.filter(
        (income) => income.id !== id
      ),
    }));
  }

  function handleGeminiKeyChange(value: string) {
    setState((prev) => ({
      ...prev,
      geminiApiKey: value,
    }));
  }

  async function handleSave() {
    try {
      setSaving(true);
      const payload: Record<string, unknown> = {
        budgetResetDay: state.budgetResetDay ?? undefined,
        recurringIncomes: state.recurringIncomes,
      };

      if (state.geminiApiKey.trim().length > 0) {
        payload.geminiApiKey = state.geminiApiKey.trim();
      }

      const res = await fetch("/api/v1/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const json: ApiResponse<UserSettingsDTO> = await res.json();

      if (!json.success) {
        toast.error(json.error ?? "Failed to save settings");
        return;
      }

      setState((prev) => ({
        ...prev,
        budgetResetDay: json.data.budgetResetDay,
        recurringIncomes: json.data.recurringIncomes,
        geminiApiKey: "",
        hasGeminiApiKey: json.data.hasGeminiApiKey,
      }));

      toast.success("Settings saved");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  async function handleClearGeminiKey() {
    try {
      setSaving(true);
      const res = await fetch("/api/v1/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ geminiApiKey: null }),
      });

      const json: ApiResponse<UserSettingsDTO> = await res.json();

      if (!json.success) {
        toast.error(json.error ?? "Failed to clear Gemini API key");
        return;
      }

      setState((prev) => ({
        ...prev,
        hasGeminiApiKey: json.data.hasGeminiApiKey,
        geminiApiKey: "",
      }));

      toast.success("Gemini API key removed");
    } catch {
      toast.error("Failed to clear Gemini API key");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your budgeting preferences and Gemini API key.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Budget preferences</CardTitle>
          <CardDescription>
            Control when your budget period resets each month.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="budget-reset-day">Budget reset day</Label>
            <div className="flex items-center gap-2">
              <Select
                value={
                  state.budgetResetDay ? String(state.budgetResetDay) : ""
                }
                onValueChange={(value) => {
                  const str = value ?? "";
                  const num = Number(str);
                  setState((prev) => ({
                    ...prev,
                    budgetResetDay: Number.isNaN(num) ? null : num,
                  }));
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 31 }).map((_, index) => {
                    const day = index + 1;
                    return (
                      <SelectItem key={day} value={String(day)}>
                        Day {day}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  setState((prev) => ({ ...prev, budgetResetDay: null }))
                }
              >
                Clear
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This affects how reports and budgets are grouped into periods.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recurring incomes</CardTitle>
          <CardDescription>
            Add monthly income sources that recur on a specific day of the
            month.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-sm text-muted-foreground">
              These are used for planning and reporting. They do not
              automatically create transactions yet.
            </p>
            <Button type="button" size="sm" onClick={handleAddRecurringIncome}>
              Add recurring income
            </Button>
          </div>

          {state.recurringIncomes.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              You have no recurring incomes configured.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table className="min-w-[600px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-2/5">Name</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Day of month</TableHead>
                    <TableHead className="w-12" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {state.recurringIncomes.map((income) => (
                    <TableRow key={income.id}>
                      <TableCell>
                        <Input
                          value={income.name}
                          onChange={(event) =>
                            handleRecurringIncomeChange(
                              income.id,
                              "name",
                              event.target.value
                            )
                          }
                          placeholder="Salary, freelance, etc."
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min={0}
                          step={0.01}
                          value={income.amount}
                          onChange={(event) =>
                            handleRecurringIncomeChange(
                              income.id,
                              "amount",
                              event.target.value
                            )
                          }
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={String(income.dayOfMonth)}
                          onValueChange={(value) =>
                            handleRecurringIncomeChange(
                              income.id,
                              "dayOfMonth",
                              value ?? String(income.dayOfMonth)
                            )
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Day" />
                          </SelectTrigger>
                          <SelectContent>
                            {Array.from({ length: 31 }).map((_, index) => {
                              const day = index + 1;
                              return (
                                <SelectItem key={day} value={String(day)}>
                                  Day {day}
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveRecurringIncome(income.id)}
                          aria-label="Remove recurring income"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Gemini API key</CardTitle>
          <CardDescription>
            Store your personal Gemini API key for AI-powered features. The key
            is encrypted and never returned once saved.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="gemini-api-key">Gemini API key</Label>
            <Input
              id="gemini-api-key"
              type="password"
              value={state.geminiApiKey}
              onChange={(event) => handleGeminiKeyChange(event.target.value)}
              placeholder={
                state.hasGeminiApiKey
                  ? "•••••••••••••• (key is set)"
                  : "Enter your Gemini API key"
              }
            />
            <p className="text-xs text-muted-foreground">
              For security reasons, the existing key is never shown. Enter a new
              key to replace it, or clear it using the button below.
            </p>
          </div>
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              Status:{" "}
              <span className="font-medium">
                {state.hasGeminiApiKey ? "Key set" : "No key set"}
              </span>
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!state.hasGeminiApiKey || saving}
                onClick={handleClearGeminiKey}
              >
                Remove key
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button type="button" disabled={saving} onClick={handleSave}>
          {saving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </div>
  );
}


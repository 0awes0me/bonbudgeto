import { render, screen } from "@testing-library/react";
import { RecentTransactions } from "./recent-transactions";
import type { TransactionWithCategory } from "@/types";

vi.mock("next/link", () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

function makeTransaction(
  overrides: Partial<TransactionWithCategory> = {}
): TransactionWithCategory {
  return {
    id: "t-1",
    amount: 50,
    type: "EXPENSE",
    description: "Coffee beans",
    date: "2026-03-01T00:00:00.000Z",
    createdAt: "2026-03-01T12:00:00.000Z",
    category: {
      id: "c-1",
      name: "Food & Drink",
      icon: null,
      color: null,
    },
    ...overrides,
  };
}

describe("RecentTransactions", () => {
  it("renders empty state message when no transactions", () => {
    render(<RecentTransactions transactions={[]} />);

    expect(screen.getByText("Recent Transactions")).toBeInTheDocument();
    expect(
      screen.getByText("No transactions this month.")
    ).toBeInTheDocument();
  });

  it("renders transaction descriptions", () => {
    const transactions = [
      makeTransaction({ id: "t-1", description: "Grocery shopping" }),
      makeTransaction({ id: "t-2", description: "Monthly rent" }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    expect(screen.getByText("Grocery shopping")).toBeInTheDocument();
    expect(screen.getByText("Monthly rent")).toBeInTheDocument();
  });

  it("falls back to category name when description is null", () => {
    const transactions = [
      makeTransaction({
        description: null,
        category: { id: "c-1", name: "Utilities", icon: null, color: null },
      }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    // Category name appears both as the fallback title and in the subtitle
    const utilityTexts = screen.getAllByText("Utilities");
    expect(utilityTexts.length).toBeGreaterThanOrEqual(1);
  });

  it("shows + prefix for income transactions", () => {
    const transactions = [
      makeTransaction({ type: "INCOME", amount: 1500 }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    expect(screen.getByText("+$1,500.00")).toBeInTheDocument();
  });

  it("shows - prefix for expense transactions", () => {
    const transactions = [
      makeTransaction({ type: "EXPENSE", amount: 42.5 }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    expect(screen.getByText("-$42.50")).toBeInTheDocument();
  });

  it("shows formatted amounts with correct styling", () => {
    const transactions = [
      makeTransaction({
        id: "t-1",
        type: "INCOME",
        amount: 200,
      }),
      makeTransaction({
        id: "t-2",
        type: "EXPENSE",
        amount: 75,
        description: "Bus fare",
      }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    const incomeEl = screen.getByText("+$200.00");
    expect(incomeEl.className).toContain("text-green-600");

    const expenseEl = screen.getByText("-$75.00");
    expect(expenseEl.className).toContain("text-red-500");
  });

  it("shows formatted date for each transaction", () => {
    const transactions = [
      makeTransaction({ date: "2026-03-15T00:00:00.000Z" }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    expect(screen.getByText("Mar 15")).toBeInTheDocument();
  });

  it("shows category name in the subtitle area", () => {
    const transactions = [
      makeTransaction({
        description: "Some purchase",
        category: {
          id: "c-1",
          name: "Shopping",
          icon: null,
          color: null,
        },
      }),
    ];

    render(<RecentTransactions transactions={transactions} />);

    expect(screen.getByText("Shopping")).toBeInTheDocument();
  });

  it('shows "View all transactions" link pointing to /transactions', () => {
    const transactions = [makeTransaction()];

    render(<RecentTransactions transactions={transactions} />);

    const link = screen.getByText("View all transactions").closest("a");
    expect(link).toHaveAttribute("href", "/transactions");
  });

  it("does not show 'View all transactions' link in empty state", () => {
    render(<RecentTransactions transactions={[]} />);

    expect(
      screen.queryByText("View all transactions")
    ).not.toBeInTheDocument();
  });
});

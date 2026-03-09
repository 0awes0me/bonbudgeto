import { render, screen } from "@testing-library/react";
import { BudgetOverview } from "./budget-overview";
import type { BudgetStatus } from "@/types";

vi.mock("next/link", () => ({
  default: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

function makeBudget(overrides: Partial<BudgetStatus> = {}): BudgetStatus {
  return {
    budgetId: "b-1",
    categoryId: "c-1",
    categoryName: "Groceries",
    budgeted: 500,
    spent: 250,
    percentage: 50,
    ...overrides,
  };
}

describe("BudgetOverview", () => {
  it("renders empty state message when no budgets", () => {
    render(<BudgetOverview budgetStatus={[]} />);

    expect(screen.getByText("Budget Status")).toBeInTheDocument();
    expect(
      screen.getByText("No budgets set for this month.")
    ).toBeInTheDocument();
  });

  it("renders budget items with category name", () => {
    const budgets = [
      makeBudget({ budgetId: "b-1", categoryName: "Groceries" }),
      makeBudget({ budgetId: "b-2", categoryName: "Rent", categoryId: "c-2" }),
    ];

    render(<BudgetOverview budgetStatus={budgets} />);

    expect(screen.getByText("Groceries")).toBeInTheDocument();
    expect(screen.getByText("Rent")).toBeInTheDocument();
  });

  it("shows formatted spent/budgeted amounts", () => {
    const budgets = [
      makeBudget({ spent: 1234.56, budgeted: 5000 }),
    ];

    render(<BudgetOverview budgetStatus={budgets} />);

    expect(
      screen.getByText("$1,234.56 / $5,000.00")
    ).toBeInTheDocument();
  });

  it("shows percentage values", () => {
    const budgets = [
      makeBudget({ percentage: 75 }),
    ];

    render(<BudgetOverview budgetStatus={budgets} />);

    expect(screen.getByText("75%")).toBeInTheDocument();
  });

  it('shows "View all budgets" link pointing to /budgets', () => {
    const budgets = [makeBudget()];

    render(<BudgetOverview budgetStatus={budgets} />);

    const link = screen.getByText("View all budgets").closest("a");
    expect(link).toHaveAttribute("href", "/budgets");
  });

  it("sorts budgets by percentage descending", () => {
    const budgets = [
      makeBudget({
        budgetId: "b-1",
        categoryName: "Low",
        percentage: 10,
      }),
      makeBudget({
        budgetId: "b-2",
        categoryName: "High",
        categoryId: "c-2",
        percentage: 90,
      }),
      makeBudget({
        budgetId: "b-3",
        categoryName: "Mid",
        categoryId: "c-3",
        percentage: 50,
      }),
    ];

    render(<BudgetOverview budgetStatus={budgets} />);

    const categoryNames = screen
      .getAllByText(/^(High|Mid|Low)$/)
      .map((el) => el.textContent);

    expect(categoryNames).toEqual(["High", "Mid", "Low"]);
  });

  it("limits display to 5 items", () => {
    const budgets = Array.from({ length: 8 }, (_, i) =>
      makeBudget({
        budgetId: `b-${i}`,
        categoryId: `c-${i}`,
        categoryName: `Category ${i}`,
        percentage: (i + 1) * 10,
      })
    );

    render(<BudgetOverview budgetStatus={budgets} />);

    // 8 budgets provided but only 5 should render
    const percentageTexts = screen.getAllByText(/%$/);
    expect(percentageTexts).toHaveLength(5);
  });

  it("does not show 'View all budgets' link in empty state", () => {
    render(<BudgetOverview budgetStatus={[]} />);

    expect(screen.queryByText("View all budgets")).not.toBeInTheDocument();
  });
});

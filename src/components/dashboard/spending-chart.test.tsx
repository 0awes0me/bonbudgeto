import { render, screen } from "@testing-library/react";
import { SpendingChart } from "./spending-chart";
import type { CategoryBreakdown } from "@/types";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: any) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children, data }: any) => (
    <div data-testid="bar-chart" data-count={data?.length}>
      {children}
    </div>
  ),
  Bar: () => <div data-testid="bar" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Cell: () => <div data-testid="cell" />,
}));

const makeCategory = (
  overrides: Partial<CategoryBreakdown> = {}
): CategoryBreakdown => ({
  categoryId: "cat-1",
  categoryName: "Food",
  categoryColor: "#ef4444",
  total: 250,
  type: "EXPENSE",
  ...overrides,
});

describe("SpendingChart", () => {
  it('renders "Spending by Category" title', () => {
    render(<SpendingChart categoryBreakdown={[]} />);

    expect(screen.getByText("Spending by Category")).toBeInTheDocument();
  });

  it("shows empty state when no expense data", () => {
    render(<SpendingChart categoryBreakdown={[]} />);

    expect(screen.getByText("No expenses this month.")).toBeInTheDocument();
    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();
  });

  it("shows empty state when only income data (no expenses)", () => {
    const incomeOnly: CategoryBreakdown[] = [
      makeCategory({ categoryId: "inc-1", categoryName: "Salary", type: "INCOME", total: 5000 }),
      makeCategory({ categoryId: "inc-2", categoryName: "Freelance", type: "INCOME", total: 1500 }),
    ];

    render(<SpendingChart categoryBreakdown={incomeOnly} />);

    expect(screen.getByText("No expenses this month.")).toBeInTheDocument();
    expect(screen.queryByTestId("bar-chart")).not.toBeInTheDocument();
  });

  it("renders chart when expense data exists", () => {
    const expenses: CategoryBreakdown[] = [
      makeCategory({ categoryId: "cat-1", categoryName: "Food", total: 250 }),
      makeCategory({ categoryId: "cat-2", categoryName: "Transport", total: 100, categoryColor: "#3b82f6" }),
    ];

    render(<SpendingChart categoryBreakdown={expenses} />);

    expect(screen.queryByText("No expenses this month.")).not.toBeInTheDocument();
    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
    expect(screen.getByTestId("bar-chart")).toHaveAttribute("data-count", "2");
  });

  it("filters out income categories", () => {
    const mixed: CategoryBreakdown[] = [
      makeCategory({ categoryId: "cat-1", categoryName: "Food", type: "EXPENSE", total: 250 }),
      makeCategory({ categoryId: "cat-2", categoryName: "Transport", type: "EXPENSE", total: 100 }),
      makeCategory({ categoryId: "inc-1", categoryName: "Salary", type: "INCOME", total: 5000 }),
      makeCategory({ categoryId: "inc-2", categoryName: "Freelance", type: "INCOME", total: 1500 }),
    ];

    render(<SpendingChart categoryBreakdown={mixed} />);

    const barChart = screen.getByTestId("bar-chart");
    // Only the 2 expense categories should be passed to the chart, not the 2 income ones
    expect(barChart).toHaveAttribute("data-count", "2");
  });
});

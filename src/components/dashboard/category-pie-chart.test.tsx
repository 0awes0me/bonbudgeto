import { render, screen } from "@testing-library/react";
import { CategoryPieChart } from "./category-pie-chart";
import type { CategoryBreakdown } from "@/types";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
  PieChart: ({ children }: any) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ data }: any) => <div data-testid="pie" data-count={data?.length} />,
  Cell: () => <div />,
  Legend: () => <div data-testid="legend" />,
  Tooltip: () => <div />,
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

describe("CategoryPieChart", () => {
  it('renders "Expense Distribution" title', () => {
    render(<CategoryPieChart categoryBreakdown={[]} />);

    expect(screen.getByText("Expense Distribution")).toBeInTheDocument();
  });

  it("shows empty state when no expense data", () => {
    render(<CategoryPieChart categoryBreakdown={[]} />);

    expect(
      screen.getByText("No expense data for this month.")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pie-chart")).not.toBeInTheDocument();
  });

  it("shows empty state when only income data", () => {
    const incomeOnly: CategoryBreakdown[] = [
      makeCategory({ categoryId: "inc-1", categoryName: "Salary", type: "INCOME", total: 5000 }),
      makeCategory({ categoryId: "inc-2", categoryName: "Freelance", type: "INCOME", total: 1500 }),
    ];

    render(<CategoryPieChart categoryBreakdown={incomeOnly} />);

    expect(
      screen.getByText("No expense data for this month.")
    ).toBeInTheDocument();
    expect(screen.queryByTestId("pie-chart")).not.toBeInTheDocument();
  });

  it("renders pie chart with expense data", () => {
    const expenses: CategoryBreakdown[] = [
      makeCategory({ categoryId: "cat-1", categoryName: "Food", total: 250 }),
      makeCategory({ categoryId: "cat-2", categoryName: "Transport", total: 100, categoryColor: "#3b82f6" }),
      makeCategory({ categoryId: "cat-3", categoryName: "Utilities", total: 75, categoryColor: null }),
    ];

    render(<CategoryPieChart categoryBreakdown={expenses} />);

    expect(
      screen.queryByText("No expense data for this month.")
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
    expect(screen.getByTestId("pie")).toHaveAttribute("data-count", "3");
    expect(screen.getByTestId("legend")).toBeInTheDocument();
  });

  it("filters out income categories from chart data", () => {
    const mixed: CategoryBreakdown[] = [
      makeCategory({ categoryId: "cat-1", categoryName: "Food", type: "EXPENSE", total: 250 }),
      makeCategory({ categoryId: "inc-1", categoryName: "Salary", type: "INCOME", total: 5000 }),
      makeCategory({ categoryId: "cat-2", categoryName: "Rent", type: "EXPENSE", total: 1200 }),
    ];

    render(<CategoryPieChart categoryBreakdown={mixed} />);

    const pie = screen.getByTestId("pie");
    // Only 2 expense categories should be in the chart data
    expect(pie).toHaveAttribute("data-count", "2");
  });
});

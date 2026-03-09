import { render, screen } from "@testing-library/react";
import { SummaryCards } from "./summary-cards";

describe("SummaryCards", () => {
  it("renders all three cards with correct labels", () => {
    render(
      <SummaryCards totalIncome={1000} totalExpenses={500} balance={500} />
    );

    expect(screen.getByText("Total Income")).toBeInTheDocument();
    expect(screen.getByText("Total Expenses")).toBeInTheDocument();
    expect(screen.getByText("Balance")).toBeInTheDocument();
  });

  it("displays formatted currency values correctly", () => {
    render(
      <SummaryCards
        totalIncome={1234.56}
        totalExpenses={789.1}
        balance={445.46}
      />
    );

    expect(screen.getByText("$1,234.56")).toBeInTheDocument();
    expect(screen.getByText("$789.10")).toBeInTheDocument();
    expect(screen.getByText("$445.46")).toBeInTheDocument();
  });

  it("handles zero values", () => {
    render(
      <SummaryCards totalIncome={0} totalExpenses={0} balance={0} />
    );

    const zeroValues = screen.getAllByText("$0.00");
    expect(zeroValues).toHaveLength(3);
  });

  it("handles large numbers with comma formatting", () => {
    render(
      <SummaryCards
        totalIncome={1000000}
        totalExpenses={999999.99}
        balance={0.01}
      />
    );

    expect(screen.getByText("$1,000,000.00")).toBeInTheDocument();
    expect(screen.getByText("$999,999.99")).toBeInTheDocument();
    expect(screen.getByText("$0.01")).toBeInTheDocument();
  });

  it("applies green color styling for positive balance", () => {
    render(
      <SummaryCards totalIncome={1000} totalExpenses={400} balance={600} />
    );

    const balanceValue = screen.getByText("$600.00");
    expect(balanceValue.className).toContain("text-green-600");
  });

  it("applies red color styling for negative balance", () => {
    render(
      <SummaryCards totalIncome={500} totalExpenses={1000} balance={-500} />
    );

    // Negative balance is formatted as $-500.00
    const balanceValue = screen.getByText("$-500.00");
    expect(balanceValue.className).toContain("text-red-500");
  });

  it("treats zero balance as non-negative (green styling)", () => {
    render(
      <SummaryCards totalIncome={0} totalExpenses={0} balance={0} />
    );

    // All three values are $0.00 — check the third card's value has green styling.
    // The balance label's sibling value element should have green color.
    const balanceLabel = screen.getByText("Balance");
    // The value element is a sibling of the container holding the label
    const cardContent = balanceLabel.closest("[data-slot='card-content']");
    expect(cardContent).not.toBeNull();

    const valueElements = cardContent!.querySelectorAll("p.font-bold");
    expect(valueElements).toHaveLength(1);
    expect(valueElements[0].className).toContain("text-green-600");
  });
});

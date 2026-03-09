import { render, screen } from "@testing-library/react";
import { Sidebar } from "./sidebar";

vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

const mockPathname = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname(),
}));

describe("Sidebar", () => {
  beforeEach(() => {
    mockPathname.mockReturnValue("/dashboard");
  });

  it("renders BudgetApp brand name", () => {
    render(<Sidebar />);

    expect(screen.getByText("BudgetApp")).toBeInTheDocument();
  });

  it("renders all 4 navigation links", () => {
    render(<Sidebar />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Transactions")).toBeInTheDocument();
    expect(screen.getByText("Categories")).toBeInTheDocument();
    expect(screen.getByText("Budgets")).toBeInTheDocument();
  });

  it("highlights active nav item based on pathname", () => {
    mockPathname.mockReturnValue("/transactions");

    render(<Sidebar />);

    const transactionsLink = screen.getByText("Transactions").closest("a");
    const dashboardLink = screen.getByText("Dashboard").closest("a");

    expect(transactionsLink?.className).toContain("bg-sidebar-accent");
    expect(transactionsLink?.className).toContain(
      "text-sidebar-accent-foreground"
    );

    // Dashboard should NOT be active
    expect(dashboardLink?.className).toContain("text-sidebar-foreground/70");
  });

  it("highlights nav item for nested routes", () => {
    mockPathname.mockReturnValue("/categories/new");

    render(<Sidebar />);

    const categoriesLink = screen.getByText("Categories").closest("a");
    expect(categoriesLink?.className).toContain("bg-sidebar-accent");
  });

  it("links point to correct hrefs", () => {
    render(<Sidebar />);

    const links = screen.getAllByRole("link");
    const hrefs = links.map((link) => link.getAttribute("href"));

    // The brand link + 4 nav links
    expect(hrefs).toContain("/dashboard");
    expect(hrefs).toContain("/transactions");
    expect(hrefs).toContain("/categories");
    expect(hrefs).toContain("/budgets");
  });

  it("brand link navigates to /dashboard", () => {
    render(<Sidebar />);

    const brandLink = screen.getByText("BudgetApp").closest("a");
    expect(brandLink).toHaveAttribute("href", "/dashboard");
  });
});

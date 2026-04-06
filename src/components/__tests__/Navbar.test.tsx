import { render, screen } from "@testing-library/react";
import { Navbar } from "@/components/landing/Navbar";

describe("Navbar", () => {
  it("renders the Oumaa brand name", () => {
    render(<Navbar />);

    expect(screen.getByText("Oumaa")).toBeInTheDocument();
  });

  it("renders Home navigation link", () => {
    render(<Navbar />);

    // There are multiple "Home" links (desktop + mobile hidden), check at least one exists
    const homeLinks = screen.getAllByText("Home");
    expect(homeLinks.length).toBeGreaterThan(0);
  });

  it("renders Rooms navigation link", () => {
    render(<Navbar />);

    const roomsLinks = screen.getAllByText("Rooms");
    expect(roomsLinks.length).toBeGreaterThan(0);
  });

  it("renders How It Works navigation link", () => {
    render(<Navbar />);

    const links = screen.getAllByText("How It Works");
    expect(links.length).toBeGreaterThan(0);
  });

  it("renders Safety & Privacy navigation link", () => {
    render(<Navbar />);

    const links = screen.getAllByText("Safety & Privacy");
    expect(links.length).toBeGreaterThan(0);
  });

  it("renders Corporate navigation link", () => {
    render(<Navbar />);

    const links = screen.getAllByText("Corporate");
    expect(links.length).toBeGreaterThan(0);
  });

  it("renders Login link when not logged in", () => {
    render(<Navbar />);

    // By default, the mock returns no user, so Login should show
    const loginLinks = screen.getAllByText("Login");
    expect(loginLinks.length).toBeGreaterThan(0);
  });

  it("brand links to home page", () => {
    render(<Navbar />);

    const brandLink = screen.getByText("Oumaa").closest("a");
    expect(brandLink).toHaveAttribute("href", "/");
  });

  it("renders the mobile menu toggle button", () => {
    render(<Navbar />);

    const toggleButton = screen.getByLabelText("Toggle menu");
    expect(toggleButton).toBeInTheDocument();
  });

  it("has correct href for navigation links", () => {
    render(<Navbar />);

    // Check desktop nav links have correct hrefs
    const allLinks = screen.getAllByRole("link");
    const hrefs = allLinks.map((link) => link.getAttribute("href"));

    expect(hrefs).toContain("/");
    expect(hrefs).toContain("/rooms");
    expect(hrefs).toContain("/how-it-works");
    expect(hrefs).toContain("/safety");
    expect(hrefs).toContain("/corporate");
    expect(hrefs).toContain("/login");
  });
});

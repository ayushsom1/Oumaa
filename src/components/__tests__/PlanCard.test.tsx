import { render, screen } from "@testing-library/react";
import { PlanCard } from "@/components/subscriptions/PlanCard";
import type { Plan } from "@/hooks/useSubscription";

// Mock the api module to prevent actual API calls
jest.mock("@/lib/api", () => ({
  api: {
    post: jest.fn().mockResolvedValue({ checkout_url: "https://checkout.stripe.com/test" }),
    get: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
  apiFetch: jest.fn(),
}));

const mePlan: Plan = {
  id: "plan-me",
  name: "Me Room Monthly",
  room_type: "me",
  price_cents: 999,
  billing_interval: "monthly",
  stripe_price_id: "price_me_123",
  currency: "USD",
  features: {},
};

const usPlan: Plan = {
  id: "plan-us",
  name: "Us Room Monthly",
  room_type: "us",
  price_cents: 1999,
  billing_interval: "monthly",
  stripe_price_id: "price_us_123",
  currency: "USD",
  features: {},
};

const coachPlan: Plan = {
  id: "plan-coach",
  name: "Coach Room Monthly",
  room_type: "coach",
  price_cents: 4999,
  billing_interval: "monthly",
  stripe_price_id: "price_coach_123",
  currency: "USD",
  features: {},
};

const freePlan: Plan = {
  id: "plan-free",
  name: "Free Plan",
  room_type: "me",
  price_cents: 0,
  billing_interval: "monthly",
  stripe_price_id: "",
  currency: "USD",
  features: {},
};

describe("PlanCard", () => {
  it("renders plan name", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    expect(screen.getByText("Me Room Monthly")).toBeInTheDocument();
  });

  it("renders USD price correctly", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    // 999 cents = $10 (toFixed(0) rounds 9.99 to 10)
    expect(screen.getByText("$10")).toBeInTheDocument();
  });

  it("renders INR price correctly", () => {
    const inrPlan: Plan = { ...mePlan, price_cents: 99900, currency: "INR" };
    render(<PlanCard plan={inrPlan} subscribed={false} />);

    // 99900 cents = ₹999
    expect(screen.getByText("₹999")).toBeInTheDocument();
  });

  it("renders 'Free' for zero-price plans", () => {
    render(<PlanCard plan={freePlan} subscribed={false} />);

    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("shows billing interval for paid plans", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    expect(screen.getByText("/monthly")).toBeInTheDocument();
  });

  it("does not show billing interval for free plans", () => {
    render(<PlanCard plan={freePlan} subscribed={false} />);

    expect(screen.queryByText("/monthly")).not.toBeInTheDocument();
  });

  it("renders features list for me room type", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    expect(screen.getByText("Private 1-on-1 AI chat")).toBeInTheDocument();
    expect(screen.getByText("Session memory (2 hours)")).toBeInTheDocument();
    expect(screen.getByText("RAG-powered responses")).toBeInTheDocument();
    expect(screen.getByText("Start a new chat anytime")).toBeInTheDocument();
  });

  it("renders features list for us room type", () => {
    render(<PlanCard plan={usPlan} subscribed={false} />);

    expect(screen.getByText("Realtime group chat")).toBeInTheDocument();
    expect(screen.getByText("AI on @ai mention")).toBeInTheDocument();
    expect(screen.getByText("Invite a partner or friend")).toBeInTheDocument();
    expect(screen.getByText("Online presence indicators")).toBeInTheDocument();
  });

  it("renders features list for coach room type", () => {
    render(<PlanCard plan={coachPlan} subscribed={false} />);

    expect(screen.getByText("Human coach access")).toBeInTheDocument();
    expect(screen.getByText("Goal-based sessions")).toBeInTheDocument();
    expect(screen.getByText("Realtime messaging")).toBeInTheDocument();
    expect(screen.getByText("Personalized guidance")).toBeInTheDocument();
  });

  it("shows 'Active' badge when subscribed", () => {
    render(<PlanCard plan={mePlan} subscribed={true} />);

    expect(screen.getByText("Active")).toBeInTheDocument();
  });

  it("shows 'Subscribed' text when subscribed to paid plan", () => {
    render(<PlanCard plan={mePlan} subscribed={true} />);

    expect(screen.getByText("Subscribed")).toBeInTheDocument();
  });

  it("shows 'Available' text when subscribed to free plan", () => {
    render(<PlanCard plan={freePlan} subscribed={true} />);

    expect(screen.getByText("Available")).toBeInTheDocument();
  });

  it("shows 'Get started' button when not subscribed to paid plan", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    expect(screen.getByText("Get started")).toBeInTheDocument();
  });

  it("shows free message when not subscribed to free plan", () => {
    render(<PlanCard plan={freePlan} subscribed={false} />);

    expect(
      screen.getByText("Free — No subscription needed")
    ).toBeInTheDocument();
  });

  it("renders description for me room type", () => {
    render(<PlanCard plan={mePlan} subscribed={false} />);

    expect(
      screen.getByText(
        "A private space for personal clarity with your personal AI companion."
      )
    ).toBeInTheDocument();
  });
});

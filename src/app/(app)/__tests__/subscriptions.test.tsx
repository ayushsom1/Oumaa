/**
 * Tests for the Subscriptions page — loading, error, and data states.
 *
 * Mocks the useSubscription hooks to simulate different scenarios.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Mock the hooks BEFORE importing the component
const mockUsePlans = jest.fn();
const mockUseSubscriptionStatus = jest.fn();

jest.mock("@/hooks/useSubscription", () => ({
  usePlans: () => mockUsePlans(),
  useSubscriptionStatus: (roomType: string) => mockUseSubscriptionStatus(roomType),
}));

jest.mock("@/hooks/useCurrency", () => ({
  useCurrency: () => ({
    currencyInfo: { currency: "USD", symbol: "$", locale: "en-US" },
    loading: false,
  }),
}));

import SubscriptionsPage from "../../(app)/subscriptions/page";

beforeEach(() => {
  jest.clearAllMocks();
  // Default: subscription status returns not subscribed
  mockUseSubscriptionStatus.mockReturnValue({
    data: { subscribed: false },
  });
});

describe("SubscriptionsPage", () => {
  describe("loading state", () => {
    it("shows loading spinner when plans are loading", () => {
      mockUsePlans.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      render(<SubscriptionsPage />);
      expect(screen.getByText("Loading plans...")).toBeInTheDocument();
    });

    it("does not show error or plans while loading", () => {
      mockUsePlans.mockReturnValue({
        data: undefined,
        isLoading: true,
        error: null,
      });

      render(<SubscriptionsPage />);
      expect(screen.queryByText("Unable to load")).not.toBeInTheDocument();
      expect(screen.queryByText("Subscriptions")).not.toBeInTheDocument();
    });
  });

  describe("error state", () => {
    it("shows error message when plans fail to load", () => {
      mockUsePlans.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error("API error: 401"),
      });

      render(<SubscriptionsPage />);
      expect(
        screen.getByText("Unable to load subscription plans. Please try again.")
      ).toBeInTheDocument();
    });

    it("shows reload button on error", () => {
      mockUsePlans.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error("Network error"),
      });

      render(<SubscriptionsPage />);
      expect(
        screen.getByRole("button", { name: "Reload" })
      ).toBeInTheDocument();
    });

    it("does not show plans or loading when error", () => {
      mockUsePlans.mockReturnValue({
        data: undefined,
        isLoading: false,
        error: new Error("fail"),
      });

      render(<SubscriptionsPage />);
      expect(screen.queryByText("Loading plans...")).not.toBeInTheDocument();
      expect(screen.queryByText("Subscriptions")).not.toBeInTheDocument();
    });
  });

  describe("success state", () => {
    it("renders the page heading", () => {
      mockUsePlans.mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<SubscriptionsPage />);
      expect(screen.getByText("Subscriptions")).toBeInTheDocument();
    });

    it("renders plans when loaded", () => {
      mockUsePlans.mockReturnValue({
        data: [
          {
            id: "plan-1",
            name: "Me Room",
            room_type: "me",
            price_cents: 0,
            billing_interval: "monthly",
            stripe_price_id: "",
            currency: "USD",
            features: {},
          },
        ],
        isLoading: false,
        error: null,
      });

      render(<SubscriptionsPage />);
      expect(screen.getByText("Me Room")).toBeInTheDocument();
    });

    it("shows empty state when no plans available", () => {
      mockUsePlans.mockReturnValue({
        data: [],
        isLoading: false,
        error: null,
      });

      render(<SubscriptionsPage />);
      expect(
        screen.getByText("No plans available at this time.")
      ).toBeInTheDocument();
    });
  });
});

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import LoginPage from "../login/page";

const mockPush = jest.fn();
(useRouter as jest.Mock).mockReturnValue({
  push: mockPush,
  replace: jest.fn(),
  back: jest.fn(),
  prefetch: jest.fn(),
  refresh: jest.fn(),
});

describe("LoginPage — Unified Auth", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Step 1: Email entry (initial view) ──

  describe("email step (initial view)", () => {
    it("renders the page heading", () => {
      render(<LoginPage />);
      expect(screen.getByText("Welcome to OUMAA")).toBeInTheDocument();
    });

    it("renders the subtitle", () => {
      render(<LoginPage />);
      expect(
        screen.getByText("Enter your email to continue")
      ).toBeInTheDocument();
    });

    it("renders the email input", () => {
      render(<LoginPage />);
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("renders the continue button", () => {
      render(<LoginPage />);
      expect(
        screen.getByRole("button", { name: "Continue" })
      ).toBeInTheDocument();
    });

    it("renders the OUMAA logo", () => {
      render(<LoginPage />);
      expect(screen.getByAltText("OUMAA")).toBeInTheDocument();
    });

    it("renders the back-to-home link", () => {
      render(<LoginPage />);
      const link = screen.getByText(/Back to home/);
      expect(link.closest("a")).toHaveAttribute("href", "/");
    });

    it("does NOT show the terms checkbox initially", () => {
      render(<LoginPage />);
      expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    });
  });

  // ── Existing user flow ──

  describe("existing user flow", () => {
    it("calls signInWithOtp with shouldCreateUser: false", async () => {
      const user = userEvent.setup();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: null,
      });

      render(<LoginPage />);
      await user.type(screen.getByLabelText("Email"), "existing@example.com");
      await user.click(screen.getByRole("button", { name: "Continue" }));

      await waitFor(() => {
        expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({
          email: "existing@example.com",
          options: { shouldCreateUser: false },
        });
      });
    });

    it("redirects to verify-otp on success", async () => {
      const user = userEvent.setup();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: null,
      });

      render(<LoginPage />);
      await user.type(screen.getByLabelText("Email"), "existing@example.com");
      await user.click(screen.getByRole("button", { name: "Continue" }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(
          "/verify-otp?email=existing%40example.com&type=email"
        );
      });
    });

    it("shows loading state while checking", async () => {
      const user = userEvent.setup();
      (supabase.auth.signInWithOtp as jest.Mock).mockReturnValueOnce(
        new Promise(() => {})
      );

      render(<LoginPage />);
      await user.type(screen.getByLabelText("Email"), "test@example.com");
      await user.click(screen.getByRole("button", { name: "Continue" }));

      expect(screen.getByText("Checking...")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Checking..." })
      ).toBeDisabled();
    });

    it("shows generic error on non-signup error", async () => {
      const user = userEvent.setup();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: { message: "Rate limit exceeded" },
      });

      render(<LoginPage />);
      await user.type(screen.getByLabelText("Email"), "test@example.com");
      await user.click(screen.getByRole("button", { name: "Continue" }));

      await waitFor(() => {
        expect(screen.getByText("Rate limit exceeded")).toBeInTheDocument();
      });
    });
  });

  // ── New user flow (terms step) ──

  describe("new user flow (terms step)", () => {
    async function reachTermsStep() {
      const user = userEvent.setup();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: { message: "Signups not allowed for otp" },
      });

      render(<LoginPage />);
      await user.type(screen.getByLabelText("Email"), "new@example.com");
      await user.click(screen.getByRole("button", { name: "Continue" }));

      await waitFor(() => {
        expect(screen.getByText("Create your account")).toBeInTheDocument();
      });

      return user;
    }

    it("shows terms step when user does not exist", async () => {
      await reachTermsStep();
      expect(screen.getByText("Create your account")).toBeInTheDocument();
      expect(
        screen.getByText("Accept the terms below to get started")
      ).toBeInTheDocument();
    });

    it("displays the email on terms step", async () => {
      await reachTermsStep();
      expect(screen.getByText("new@example.com")).toBeInTheDocument();
    });

    it("shows the terms checkbox", async () => {
      await reachTermsStep();
      expect(screen.getByRole("checkbox")).toBeInTheDocument();
    });

    it("shows links to terms, legal, and confidentiality", async () => {
      await reachTermsStep();
      expect(
        screen.getByRole("link", { name: /Terms of Use/i })
      ).toHaveAttribute("href", "/terms");
      expect(
        screen.getByRole("link", { name: /Legal Terms/i })
      ).toHaveAttribute("href", "/legal");
      expect(
        screen.getByRole("link", { name: /Confidentiality/i })
      ).toHaveAttribute("href", "/confidentiality");
    });

    it("shows the create account button (disabled)", async () => {
      await reachTermsStep();
      const btn = screen.getByRole("button", { name: "Create account" });
      expect(btn).toBeDisabled();
    });

    it("enables button after accepting terms", async () => {
      const user = await reachTermsStep();
      await user.click(screen.getByRole("checkbox"));
      expect(
        screen.getByRole("button", { name: "Create account" })
      ).toBeEnabled();
    });

    it("shows a 'use different email' button", async () => {
      await reachTermsStep();
      expect(
        screen.getByRole("button", { name: /different email/i })
      ).toBeInTheDocument();
    });

    it("goes back to email step on 'use different email'", async () => {
      const user = await reachTermsStep();
      await user.click(
        screen.getByRole("button", { name: /different email/i })
      );
      expect(screen.getByText("Welcome to OUMAA")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("calls signInWithOtp with shouldCreateUser: true on signup", async () => {
      const user = await reachTermsStep();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: null,
      });

      await user.click(screen.getByRole("checkbox"));
      await user.click(
        screen.getByRole("button", { name: "Create account" })
      );

      await waitFor(() => {
        expect(supabase.auth.signInWithOtp).toHaveBeenLastCalledWith(
          expect.objectContaining({
            email: "new@example.com",
            options: expect.objectContaining({
              shouldCreateUser: true,
            }),
          })
        );
      });
    });

    it("includes accepted_terms_at in signup metadata", async () => {
      const user = await reachTermsStep();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: null,
      });

      await user.click(screen.getByRole("checkbox"));
      await user.click(
        screen.getByRole("button", { name: "Create account" })
      );

      await waitFor(() => {
        const call = (supabase.auth.signInWithOtp as jest.Mock).mock.calls;
        const lastCall = call[call.length - 1][0];
        expect(lastCall.options.data.accepted_terms_at).toBeDefined();
      });
    });

    it("redirects to verify-otp on successful signup", async () => {
      const user = await reachTermsStep();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: null,
      });

      await user.click(screen.getByRole("checkbox"));
      await user.click(
        screen.getByRole("button", { name: "Create account" })
      );

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith(
          "/verify-otp?email=new%40example.com&type=email"
        );
      });
    });

    it("shows error on signup failure", async () => {
      const user = await reachTermsStep();
      (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
        error: { message: "Email rate limit exceeded" },
      });

      await user.click(screen.getByRole("checkbox"));
      await user.click(
        screen.getByRole("button", { name: "Create account" })
      );

      await waitFor(() => {
        expect(
          screen.getByText("Email rate limit exceeded")
        ).toBeInTheDocument();
      });
    });

    it("shows loading state during signup", async () => {
      const user = await reachTermsStep();
      (supabase.auth.signInWithOtp as jest.Mock).mockReturnValueOnce(
        new Promise(() => {})
      );

      await user.click(screen.getByRole("checkbox"));
      await user.click(
        screen.getByRole("button", { name: "Create account" })
      );

      expect(screen.getByText("Sending code...")).toBeInTheDocument();
    });
  });
});

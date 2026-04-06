import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import VerifyOTPPage from "../verify-otp/page";

const mockPush = jest.fn();
const mockRefresh = jest.fn();
(useRouter as jest.Mock).mockReturnValue({
  push: mockPush,
  replace: jest.fn(),
  back: jest.fn(),
  prefetch: jest.fn(),
  refresh: mockRefresh,
});

describe("VerifyOTPPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default: email param present
    (useSearchParams as jest.Mock).mockReturnValue(
      new URLSearchParams("email=test@example.com&type=email")
    );
  });

  it("renders the heading", () => {
    render(<VerifyOTPPage />);
    expect(screen.getByText("Check your email")).toBeInTheDocument();
  });

  it("displays the email from query params", () => {
    render(<VerifyOTPPage />);
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
  });

  it("renders the code input field", () => {
    render(<VerifyOTPPage />);
    expect(screen.getByPlaceholderText("Enter code")).toBeInTheDocument();
  });

  it("renders the verify button", () => {
    render(<VerifyOTPPage />);
    expect(
      screen.getByRole("button", { name: "Verify" })
    ).toBeInTheDocument();
  });

  it("verify button is disabled when code is empty", () => {
    render(<VerifyOTPPage />);
    expect(screen.getByRole("button", { name: "Verify" })).toBeDisabled();
  });

  it("renders resend code button", () => {
    render(<VerifyOTPPage />);
    expect(
      screen.getByRole("button", { name: "Resend code" })
    ).toBeInTheDocument();
  });

  it("renders sign-in-with-different-account button", () => {
    render(<VerifyOTPPage />);
    expect(
      screen.getByRole("button", { name: /different account/i })
    ).toBeInTheDocument();
  });

  it("renders the spam/junk notice", () => {
    render(<VerifyOTPPage />);
    expect(screen.getByText(/spam or junk/i)).toBeInTheDocument();
  });

  it("only allows numeric input", async () => {
    const user = userEvent.setup();
    render(<VerifyOTPPage />);
    const input = screen.getByPlaceholderText("Enter code");
    await user.type(input, "abc123def456");
    expect(input).toHaveValue("123456");
  });

  it("calls verifyOtp on form submit", async () => {
    const user = userEvent.setup();
    (supabase.auth.verifyOtp as jest.Mock).mockResolvedValueOnce({
      error: null,
      data: { session: { access_token: "tok" } },
    });

    render(<VerifyOTPPage />);
    await user.type(screen.getByPlaceholderText("Enter code"), "123456");
    await user.click(screen.getByRole("button", { name: "Verify" }));

    await waitFor(() => {
      expect(supabase.auth.verifyOtp).toHaveBeenCalledWith({
        email: "test@example.com",
        token: "123456",
        type: "email",
      });
    });
  });

  it("redirects to dashboard on successful verification", async () => {
    const user = userEvent.setup();
    (supabase.auth.verifyOtp as jest.Mock).mockResolvedValueOnce({
      error: null,
      data: { session: { access_token: "tok" } },
    });

    render(<VerifyOTPPage />);
    await user.type(screen.getByPlaceholderText("Enter code"), "123456");
    await user.click(screen.getByRole("button", { name: "Verify" }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/dashboard");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("falls back to signup type if email type fails", async () => {
    const user = userEvent.setup();
    (supabase.auth.verifyOtp as jest.Mock)
      .mockResolvedValueOnce({ error: { message: "Token invalid" } }) // email type fails
      .mockResolvedValueOnce({ error: null, data: { session: {} } }); // signup type succeeds

    render(<VerifyOTPPage />);
    await user.type(screen.getByPlaceholderText("Enter code"), "654321");
    await user.click(screen.getByRole("button", { name: "Verify" }));

    await waitFor(() => {
      expect(supabase.auth.verifyOtp).toHaveBeenCalledTimes(2);
      expect(supabase.auth.verifyOtp).toHaveBeenLastCalledWith({
        email: "test@example.com",
        token: "654321",
        type: "signup",
      });
    });
  });

  it("shows error on verification failure", async () => {
    const user = userEvent.setup();
    (supabase.auth.verifyOtp as jest.Mock)
      .mockResolvedValueOnce({ error: { message: "bad" } })
      .mockResolvedValueOnce({ error: { message: "Invalid OTP" } });

    render(<VerifyOTPPage />);
    await user.type(screen.getByPlaceholderText("Enter code"), "000000");
    await user.click(screen.getByRole("button", { name: "Verify" }));

    await waitFor(() => {
      expect(screen.getByText("Invalid OTP")).toBeInTheDocument();
    });
  });

  it("shows loading state while verifying", async () => {
    const user = userEvent.setup();
    (supabase.auth.verifyOtp as jest.Mock).mockReturnValueOnce(
      new Promise(() => {})
    );

    render(<VerifyOTPPage />);
    await user.type(screen.getByPlaceholderText("Enter code"), "123456");
    await user.click(screen.getByRole("button", { name: "Verify" }));

    expect(screen.getByText("Verifying...")).toBeInTheDocument();
  });

  it("resend button calls signInWithOtp", async () => {
    const user = userEvent.setup();
    (supabase.auth.signInWithOtp as jest.Mock).mockResolvedValueOnce({
      error: null,
    });

    render(<VerifyOTPPage />);
    await user.click(screen.getByRole("button", { name: "Resend code" }));

    await waitFor(() => {
      expect(supabase.auth.signInWithOtp).toHaveBeenCalledWith({
        email: "test@example.com",
      });
    });
  });

  it("sign-out button calls signOut and redirects to login", async () => {
    const user = userEvent.setup();
    (supabase.auth.signOut as jest.Mock).mockResolvedValueOnce({});

    render(<VerifyOTPPage />);
    await user.click(
      screen.getByRole("button", { name: /different account/i })
    );

    await waitFor(() => {
      expect(supabase.auth.signOut).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith("/login");
    });
  });
});

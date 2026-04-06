import { render, screen } from "@testing-library/react";
import { MessageBubble } from "@/components/chat/MessageBubble";

describe("MessageBubble", () => {
  it("renders user message content", () => {
    render(<MessageBubble role="user" content="Hello there!" />);

    expect(screen.getByText("Hello there!")).toBeInTheDocument();
  });

  it("renders assistant message content", () => {
    render(
      <MessageBubble role="assistant" content="I can help with that." />
    );

    expect(screen.getByText("I can help with that.")).toBeInTheDocument();
  });

  it("applies user styling (dark background) for user messages", () => {
    render(<MessageBubble role="user" content="User msg" />);

    const bubble = screen.getByText("User msg");
    expect(bubble.className).toContain("bg-[#111827]");
    expect(bubble.className).toContain("text-white");
  });

  it("applies assistant styling (white background) for AI messages", () => {
    render(<MessageBubble role="assistant" content="AI msg" />);

    const bubble = screen.getByText("AI msg");
    expect(bubble.className).toContain("bg-white");
    expect(bubble.className).toContain("border");
  });

  it("shows AI avatar for assistant messages", () => {
    const { container } = render(
      <MessageBubble role="assistant" content="AI response" />
    );

    // AI avatar is a div with rounded-full class containing an SVG
    const avatar = container.querySelector(".rounded-full");
    expect(avatar).toBeInTheDocument();
  });

  it("does not show AI avatar for user messages", () => {
    const { container } = render(
      <MessageBubble role="user" content="User message" />
    );

    // The outer flex container has rounded-2xl on the bubble, but no rounded-full avatar
    const avatars = container.querySelectorAll(".rounded-full");
    expect(avatars).toHaveLength(0);
  });

  it("renders multiline content with whitespace preserved", () => {
    render(<MessageBubble role="user" content="Line 1" />);

    const bubble = screen.getByText("Line 1");
    expect(bubble.className).toContain("whitespace-pre-wrap");
  });

  it("aligns user messages to the right", () => {
    const { container } = render(
      <MessageBubble role="user" content="Right aligned" />
    );

    const wrapper = container.firstElementChild;
    expect(wrapper?.className).toContain("flex-row-reverse");
  });

  it("aligns assistant messages to the left", () => {
    const { container } = render(
      <MessageBubble role="assistant" content="Left aligned" />
    );

    const wrapper = container.firstElementChild;
    expect(wrapper?.className).toContain("flex-row");
    expect(wrapper?.className).not.toContain("flex-row-reverse");
  });
});

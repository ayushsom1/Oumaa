import { render, screen } from "@testing-library/react";
import { RoomCard } from "@/components/rooms/RoomCard";
import type { Room } from "@/hooks/useRooms";

const baseRoom: Room = {
  id: "room-123",
  type: "me",
  name: "My Personal Room",
  description: "A room for personal reflection",
  status: "active",
  my_role: "owner",
  created_at: "2025-01-15T10:00:00Z",
};

describe("RoomCard", () => {
  it("renders room name", () => {
    render(<RoomCard room={baseRoom} />);

    expect(screen.getByText("My Personal Room")).toBeInTheDocument();
  });

  it("renders room description", () => {
    render(<RoomCard room={baseRoom} />);

    expect(
      screen.getByText("A room for personal reflection")
    ).toBeInTheDocument();
  });

  it("does not render description when null", () => {
    const room: Room = { ...baseRoom, description: null };
    render(<RoomCard room={room} />);

    expect(
      screen.queryByText("A room for personal reflection")
    ).not.toBeInTheDocument();
  });

  it("shows 'Me Room' label for me type", () => {
    render(<RoomCard room={baseRoom} />);

    expect(screen.getByText("Me Room")).toBeInTheDocument();
  });

  it("shows 'Us Room' label for us type", () => {
    const room: Room = { ...baseRoom, type: "us" };
    render(<RoomCard room={room} />);

    expect(screen.getByText("Us Room")).toBeInTheDocument();
  });

  it("shows 'Coach Room' label for coach type", () => {
    const room: Room = { ...baseRoom, type: "coach" };
    render(<RoomCard room={room} />);

    expect(screen.getByText("Coach Room")).toBeInTheDocument();
  });

  it("applies correct color for me room type", () => {
    render(<RoomCard room={baseRoom} />);

    const badge = screen.getByText("Me Room");
    expect(badge.className).toContain("text-blue-700");
  });

  it("applies correct color for us room type", () => {
    const room: Room = { ...baseRoom, type: "us" };
    render(<RoomCard room={room} />);

    const badge = screen.getByText("Us Room");
    expect(badge.className).toContain("text-green-700");
  });

  it("applies correct color for coach room type", () => {
    const room: Room = { ...baseRoom, type: "coach" };
    render(<RoomCard room={room} />);

    const badge = screen.getByText("Coach Room");
    expect(badge.className).toContain("text-purple-700");
  });

  it("links to the room page", () => {
    render(<RoomCard room={baseRoom} />);

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/rooms/room-123");
  });

  it("displays the creation date", () => {
    render(<RoomCard room={baseRoom} />);

    // The date is formatted via toLocaleDateString()
    // The exact format depends on locale, so just check it's present
    const dateElement = screen.getByText(/2025/);
    expect(dateElement).toBeInTheDocument();
  });
});

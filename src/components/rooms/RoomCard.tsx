"use client";

import Link from "next/link";
import type { Room } from "@/hooks/useRooms";

const typeLabels: Record<string, string> = {
  me: "Me Room",
  us: "Us Room",
  coach: "Coach Room",
};

const typeColors: Record<string, string> = {
  me: "bg-blue-50 text-blue-700 border-blue-200",
  us: "bg-green-50 text-green-700 border-green-200",
  coach: "bg-purple-50 text-purple-700 border-purple-200",
};

export function RoomCard({ room }: { room: Room }) {
  return (
    <Link
      href={`/rooms/${room.id}`}
      className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-center justify-between mb-2">
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded-full border ${typeColors[room.type]}`}
        >
          {typeLabels[room.type]}
        </span>
        <span className="text-xs text-gray-400">
          {new Date(room.created_at).toLocaleDateString()}
        </span>
      </div>
      <h3 className="font-medium text-sm text-gray-900">{room.name}</h3>
      {room.description && (
        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
          {room.description}
        </p>
      )}
    </Link>
  );
}

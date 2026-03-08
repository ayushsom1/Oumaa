"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCreateRoom } from "@/hooks/useRooms";
import { useAppStore } from "@/lib/store";

interface Props {
  open: boolean;
  onClose: () => void;
}

const roomTypes = [
  {
    type: "me" as const,
    label: "Me Room",
    desc: "1-on-1 chat with AI assistant",
  },
  {
    type: "us" as const,
    label: "Us Room",
    desc: "Group chat with AI on @ai mention",
  },
  {
    type: "coach" as const,
    label: "Coach Room",
    desc: "Chat with a human coach",
  },
];

export function CreateRoomDialog({ open, onClose }: Props) {
  const router = useRouter();
  const { appRole, subscribedRoomTypes } = useAppStore();
  const isAdmin = appRole === "admin";
  const [selectedType, setSelectedType] = useState<"me" | "us" | "coach">("me");
  const [name, setName] = useState("");
  const createRoom = useCreateRoom();

  if (!open) return null;

  const availableTypes = roomTypes.filter(
    (rt) => isAdmin || subscribedRoomTypes.includes(rt.type)
  );
  const lockedTypes = roomTypes.filter(
    (rt) => !isAdmin && !subscribedRoomTypes.includes(rt.type)
  );

  async function handleCreate() {
    await createRoom.mutateAsync({
      type: selectedType,
      name: name || undefined,
    });
    setName("");
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-white rounded-t-xl sm:rounded-xl shadow-lg w-full sm:max-w-md p-5 sm:p-6 space-y-4 border border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">Create a Room</h2>

        <div className="space-y-2">
          {availableTypes.map((rt) => (
            <button
              key={rt.type}
              onClick={() => setSelectedType(rt.type)}
              className={`w-full text-left p-3 rounded-lg border text-sm transition-colors ${
                selectedType === rt.type
                  ? "border-gray-900 bg-gray-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <div className="font-medium text-gray-900">{rt.label}</div>
              <div className="text-xs text-gray-500">{rt.desc}</div>
            </button>
          ))}

          {lockedTypes.map((rt) => (
            <button
              key={rt.type}
              onClick={() => router.push("/subscriptions")}
              className="w-full text-left p-3 rounded-lg border border-gray-100 bg-gray-50 text-sm opacity-60 cursor-pointer hover:opacity-80 transition-opacity"
            >
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-gray-500">{rt.label}</div>
                  <div className="text-xs text-gray-400">{rt.desc}</div>
                </div>
                <span className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  Subscribe
                </span>
              </div>
            </button>
          ))}
        </div>

        {availableTypes.length > 0 && (
          <>
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700">
                Room name <span className="text-gray-400">(optional)</span>
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                placeholder="My chat room"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={createRoom.isPending || !availableTypes.some((t) => t.type === selectedType)}
                className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 transition-colors"
              >
                {createRoom.isPending ? "Creating..." : "Create"}
              </button>
            </div>
          </>
        )}

        {availableTypes.length === 0 && (
          <div className="text-center py-4">
            <p className="text-sm text-gray-500 mb-3">You need a subscription to create rooms.</p>
            <button
              onClick={() => { onClose(); router.push("/subscriptions"); }}
              className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              View Plans
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

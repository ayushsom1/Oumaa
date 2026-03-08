"use client";

import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useAppStore } from "@/lib/store";

const roomTypes = [
  {
    type: "me",
    label: "Me Room",
    tagline: "A private space for personal clarity",
    description:
      "Pause, reflect, and organize your thoughts at your own pace with your personal AI companion.",
    gradient: "from-sky-50 to-blue-50",
    border: "border-blue-100",
    iconBg: "bg-blue-100",
    iconColor: "text-blue-600",
    dotColor: "bg-blue-400",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
        />
      </svg>
    ),
  },
  {
    type: "us",
    label: "Us Room",
    tagline: "For two people to talk and understand",
    description:
      "A shared space to communicate and grow together, with AI guidance when you need it — just type @ai.",
    gradient: "from-emerald-50 to-teal-50",
    border: "border-emerald-100",
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-600",
    dotColor: "bg-emerald-400",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"
        />
      </svg>
    ),
  },
  {
    type: "coach",
    label: "Coach Room",
    tagline: "Guided sessions for your personal goals",
    description:
      "Work with a dedicated human coach to set intentions and achieve your goals, step by steady step.",
    gradient: "from-violet-50 to-purple-50",
    border: "border-violet-100",
    iconBg: "bg-violet-100",
    iconColor: "text-violet-600",
    dotColor: "bg-violet-400",
    icon: (
      <svg
        className="w-5 h-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456z"
        />
      </svg>
    ),
  },
];

interface PendingInvitation {
  id: string;
  token: string;
  invited_email: string;
  status: string;
  expires_at: string;
  rooms: { id: string; type: string; name: string };
}

function PendingInvitations() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: invitations } = useQuery<PendingInvitation[]>({
    queryKey: ["my-invitations"],
    queryFn: () => api.get("/api/v1/rooms/invitations/pending"),
  });

  const accept = useMutation({
    mutationFn: (token: string) =>
      api.post<{ status: string; room: { id: string } }>(
        "/api/v1/rooms/invitations/accept",
        { token }
      ),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["my-invitations"] });
      if (data.room?.id) {
        router.push(`/rooms/${data.room.id}`);
      }
    },
  });

  if (!invitations || invitations.length === 0) return null;

  return (
    <div className="mb-8">
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-3">
        Pending Invitations
      </p>
      <div className="space-y-2">
        {invitations.map((inv) => (
          <div
            key={inv.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-amber-200 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0">
                <svg
                  className="w-4 h-4 text-amber-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {inv.rooms?.name || "Room Invitation"}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {inv.rooms?.type} room &middot; Expires{" "}
                  {new Date(inv.expires_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={() => accept.mutate(inv.token)}
              disabled={accept.isPending}
              className="px-4 py-2 text-xs font-semibold bg-[#111827] text-white rounded-xl hover:bg-gray-800 disabled:opacity-50 transition-colors"
            >
              {accept.isPending ? "Joining..." : "Accept"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { subscribedRoomTypes, appRole, user } = useAppStore();
  const isAdmin = appRole === "admin";

  const enterRoom = useMutation({
    mutationFn: (type: string) =>
      api.post<{ id: string }>(`/api/v1/rooms/enter/${type}`),
    onSuccess: (room) => {
      router.push(`/rooms/${room.id}`);
    },
  });

  const firstName =
    user?.user_metadata?.display_name ||
    user?.email?.split("@")[0] ||
    "there";

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Welcome back
        </p>
        <h1 className="text-2xl font-serif text-gray-900 leading-snug">
          Hello, {firstName}.
        </h1>
        <p className="text-sm text-gray-500 mt-1.5">
          Choose a room to begin your session.
        </p>
      </div>

      <PendingInvitations />

      {/* Room grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {roomTypes.map((rt) => {
          const hasAccess = isAdmin || rt.type === "me" || subscribedRoomTypes.includes(rt.type);
          const isLoading =
            enterRoom.isPending && enterRoom.variables === rt.type;

          return (
            <button
              key={rt.type}
              onClick={() => {
                if (hasAccess) {
                  enterRoom.mutate(rt.type);
                } else {
                  router.push("/subscriptions");
                }
              }}
              disabled={enterRoom.isPending}
              className={`group relative text-left p-5 rounded-2xl border transition-all duration-200 ${
                hasAccess
                  ? `bg-gradient-to-br ${rt.gradient} ${rt.border} hover:shadow-md hover:-translate-y-0.5 cursor-pointer`
                  : "bg-white border-gray-100 opacity-60 cursor-pointer"
              }`}
            >
              {/* Icon */}
              <div
                className={`inline-flex items-center justify-center w-10 h-10 rounded-xl mb-4 ${
                  hasAccess ? rt.iconBg : "bg-gray-100"
                }`}
              >
                <span className={hasAccess ? rt.iconColor : "text-gray-400"}>
                  {rt.icon}
                </span>
              </div>

              {/* Content */}
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">
                {rt.label}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed mb-4">
                {rt.tagline}
              </p>

              {/* Footer */}
              {hasAccess ? (
                <div className="flex items-center gap-1.5 text-xs font-medium text-gray-400">
                  {isLoading ? (
                    <span>Opening...</span>
                  ) : (
                    <>
                      <span>Enter room</span>
                      <svg
                        className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                        />
                      </svg>
                    </>
                  )}
                </div>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
                  <svg
                    className="w-3 h-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                    />
                  </svg>
                  Subscribe to access
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Empty state */}
      {false && !isAdmin && subscribedRoomTypes.length === 0 && (
        <div className="mt-8 text-center py-12 bg-white rounded-2xl border border-gray-100 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-5 h-5 text-gray-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.59 14.37a6 6 0 01-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 006.16-12.12A14.98 14.98 0 009.631 8.41m5.96 5.96a14.926 14.926 0 01-5.841 2.58m-.119-8.54a6 6 0 00-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 00-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 01-2.448-2.448 14.9 14.9 0 01.06-.312m-2.24 2.39a4.493 4.493 0 00-1.757 4.306 4.493 4.493 0 004.306-1.758M16.5 9a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z"
              />
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-700 mb-1">
            No rooms unlocked yet
          </p>
          <p className="text-xs text-gray-400 mb-5">
            Subscribe to a plan to start your journey with Oumaa.
          </p>
          <button
            onClick={() => router.push("/subscriptions")}
            className="px-5 py-2.5 text-sm font-semibold bg-[#111827] text-white rounded-xl hover:bg-gray-800 transition-colors"
          >
            View Plans
          </button>
        </div>
      )}
    </div>
  );
}

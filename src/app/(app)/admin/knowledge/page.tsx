"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface Document {
  id: string;
  title: string;
  source_type: string;
  status: string;
  chunk_count: number;
  room_type: "me" | "us" | "coach" | null;
  created_at: string;
}

const statusConfig: Record<
  string,
  { label: string; bg: string; dot: string }
> = {
  ready: {
    label: "Ready",
    bg: "bg-emerald-50 text-emerald-700 border-emerald-100",
    dot: "bg-emerald-400",
  },
  processing: {
    label: "Processing",
    bg: "bg-amber-50 text-amber-700 border-amber-100",
    dot: "bg-amber-400",
  },
};

const roomTypeBadge: Record<string, { label: string; bg: string }> = {
  me: { label: "Me", bg: "bg-blue-50 text-blue-700 border-blue-100" },
  us: { label: "Us", bg: "bg-emerald-50 text-emerald-700 border-emerald-100" },
  coach: {
    label: "Coach",
    bg: "bg-violet-50 text-violet-700 border-violet-100",
  },
};

type RoomTypeFilter = "all" | "me" | "us" | "coach";

export default function KnowledgeBasePage() {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [uploadRoomType, setUploadRoomType] = useState<"me" | "us" | "coach">("me");
  const [filterType, setFilterType] = useState<RoomTypeFilter>("all");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const { data: documents, isLoading } = useQuery<Document[]>({
    queryKey: ["knowledge-documents", filterType],
    queryFn: () => {
      const params = filterType !== "all" ? `?room_type=${filterType}` : "";
      return api.get(`/api/v1/knowledge/documents${params}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/api/v1/knowledge/${id}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] }),
  });

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const file = fileRef.current?.files?.[0];
    if (!file || !title.trim()) {
      setError("Please provide both a title and a file.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", title.trim());
      formData.append("room_type", uploadRoomType);

      const { supabase } = await import("@/lib/supabase");
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const token = session?.access_token || "";

      const res = await fetch(
        `${
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
        }/api/v1/knowledge/upload`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.detail || `Upload failed: ${res.status}`);
      }

      setTitle("");
      if (fileRef.current) fileRef.current.value = "";
      queryClient.invalidateQueries({ queryKey: ["knowledge-documents"] });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const filterTabs: { value: RoomTypeFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "me", label: "Me Rooms" },
    { value: "us", label: "Us Rooms" },
    { value: "coach", label: "Coach Rooms" },
  ];

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="mb-8">
        <p className="text-xs font-semibold text-[#d4a843] uppercase tracking-widest mb-1.5">
          Admin
        </p>
        <h1 className="text-2xl font-serif text-gray-900">Knowledge Base</h1>
        <p className="text-sm text-gray-500 mt-1.5">
          Upload documents that the AI uses to answer questions. Documents are
          scoped to a room type.
        </p>
      </div>

      {/* Upload form */}
      <form
        onSubmit={handleUpload}
        className="bg-white border border-gray-200 rounded-2xl p-6 mb-8 shadow-sm"
      >
        <h2 className="text-sm font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <svg
            className="w-4 h-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
            />
          </svg>
          Upload New Document
        </h2>

        {error && (
          <div className="flex items-start gap-2 bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-100 mb-4">
            <svg
              className="w-4 h-4 mt-0.5 flex-shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Room Type
            </label>
            <div className="flex gap-2 flex-wrap">
              {(["me", "us", "coach"] as const).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setUploadRoomType(rt)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    uploadRoomType === rt
                      ? "bg-[#111827] text-white border-[#111827]"
                      : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  {rt === "me" ? "Me Rooms" : rt === "us" ? "Us Rooms" : "Coach Rooms"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              Document Title
            </label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#f5f4f0] border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#111827]/10 focus:border-gray-300 transition-all"
              placeholder="e.g. Company FAQ, Product Guide"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">
              File{" "}
              <span className="text-gray-400 font-normal">
                (.txt, .md, .csv)
              </span>
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.md,.csv,.text"
              required
              className="w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border file:border-gray-200 file:text-xs file:font-semibold file:bg-white file:text-gray-700 hover:file:bg-gray-50 file:cursor-pointer file:transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#111827] text-white rounded-xl text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition-colors"
          >
            {uploading ? (
              <>
                <svg
                  className="w-3.5 h-3.5 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                Uploading & Embedding...
              </>
            ) : (
              <>
                <svg
                  className="w-3.5 h-3.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                  />
                </svg>
                Upload Document
              </>
            )}
          </button>
        </div>
      </form>

      {/* Document list */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 gap-2">
          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest">
            Documents ({documents?.length ?? 0})
          </p>
          <div className="flex gap-1 flex-wrap">
            {filterTabs.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilterType(tab.value)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                  filterType === tab.value
                    ? "bg-[#111827] text-white"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-400 py-4">
            <svg
              className="w-4 h-4 animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Loading documents...
          </div>
        ) : documents?.length === 0 ? (
          <div className="text-center py-14 bg-white border border-gray-100 rounded-2xl">
            <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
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
                  d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-400">
              No documents yet
            </p>
            <p className="text-xs text-gray-300 mt-1">
              Upload a text file above to build the AI knowledge base.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents?.map((doc) => {
              const s = statusConfig[doc.status] ?? {
                label: doc.status,
                bg: "bg-gray-50 text-gray-600 border-gray-100",
                dot: "bg-gray-300",
              };
              const rtBadge = doc.room_type
                ? roomTypeBadge[doc.room_type]
                : null;
              return (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 sm:gap-4 bg-white border border-gray-100 rounded-xl px-3 sm:px-5 py-3 sm:py-3.5 shadow-sm"
                >
                  <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-4 h-4 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={1.5}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {doc.title}
                      </h3>
                      {rtBadge && (
                        <span
                          className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${rtBadge.bg}`}
                        >
                          {rtBadge.label}
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${s.bg}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${s.dot}`}
                        />
                        {s.label}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {doc.chunk_count} chunks &middot;{" "}
                      {new Date(doc.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          "Delete this document and all its embeddings?"
                        )
                      ) {
                        deleteMutation.mutate(doc.id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="flex-shrink-0 px-3 py-1.5 text-xs font-medium text-red-500 border border-red-100 rounded-lg hover:bg-red-50 disabled:opacity-50 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

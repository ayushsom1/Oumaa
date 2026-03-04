import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface Room {
  id: string;
  type: "me" | "us" | "coach";
  name: string;
  description: string | null;
  status: string;
  my_role: string;
  created_at: string;
}

export function useCreateRoom() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { type: "me" | "us" | "coach"; name?: string }) =>
      api.post<Room>(`/api/v1/rooms/${data.type}`, { name: data.name }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
  });
}

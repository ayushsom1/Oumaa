export interface Room {
  id: string;
  type: "me" | "us" | "coach";
  name: string;
  description: string | null;
  status: string;
  my_role: string;
  created_at: string;
}

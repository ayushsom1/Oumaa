import { redirect } from "next/navigation";

/**
 * Signup is now handled by the unified /login page.
 * This redirect keeps old links and bookmarks working.
 */
export default function SignupPage() {
  redirect("/login");
}

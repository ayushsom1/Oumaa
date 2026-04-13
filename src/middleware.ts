import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Handle auth code exchange (password reset, email confirm)
  const code = request.nextUrl.searchParams.get("code");
  if (code && request.nextUrl.pathname === "/login") {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const url = request.nextUrl.clone();
      url.searchParams.delete("code");
      url.searchParams.set("reset", "1");
      return NextResponse.redirect(url, { headers: supabaseResponse.headers });
    }
    const url = request.nextUrl.clone();
    url.searchParams.delete("code");
    url.searchParams.set("error", "Reset link is invalid or has expired. Please request a new one.");
    return NextResponse.redirect(url, { headers: supabaseResponse.headers });
  }

  // Redirect /signup to /login (unified auth page)
  if (request.nextUrl.pathname.startsWith("/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/verify-otp");

  const publicPaths = ["/", "/rooms", "/how-it-works", "/safety", "/terms", "/about", "/contact", "/journal", "/privacy", "/legal", "/confidentiality", "/corporate"];
  const isPublicPage = publicPaths.includes(request.nextUrl.pathname);

  // Skip auth check entirely for public pages — saves ~100-200ms per request
  if (isPublicPage) {
    return supabaseResponse;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Don't redirect if on password reset or error flow
  const hasAuthCallback =
    request.nextUrl.searchParams.has("reset") ||
    request.nextUrl.searchParams.has("error");

  // Redirect logged-in users from login to dashboard
  if (
    user &&
    !hasAuthCallback &&
    request.nextUrl.pathname.startsWith("/login")
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  // // Custom MFA disabled — using Supabase OTP instead
  // if (user && !isAuthPage && !isPublicPage) {
  //   try {
  //     const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  //     const session = await supabase.auth.getSession();
  //     const token = session.data.session?.access_token;
  //     if (token) {
  //       const mfaRes = await fetch(`${apiUrl}/api/v1/auth/mfa/status`, {
  //         headers: { Authorization: `Bearer ${token}` },
  //       });
  //       if (mfaRes.ok) {
  //         const mfaData = await mfaRes.json();
  //         if (mfaData.mfa_enabled && !mfaData.mfa_verified) {
  //           const url = request.nextUrl.clone();
  //           url.pathname = "/verify-otp";
  //           return NextResponse.redirect(url);
  //         }
  //       }
  //     }
  //   } catch {
  //   }
  // }

  // Block non-admin users from /admin routes
  if (user && request.nextUrl.pathname.startsWith("/admin")) {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (!data || data.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|monitoring|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};

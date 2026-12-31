import { NextRequest, NextResponse } from "next/server";
import { setAdminSessionCookie, verifyCredentials } from "@/lib/auth";
import { clearRateLimit, consumeRateLimit, getClientIp, LOGIN_LIMIT } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  let username: string;
  let password: string;
  try {
    const body = (await request.json()) as { username?: unknown; password?: unknown };
    username = typeof body.username === "string" ? body.username.trim() : "";
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Invalid login request" }, { status: 400 });
  }

  if (!username || !password) {
    return NextResponse.json(
      { error: "Username and password are required" },
      { status: 400 }
    );
  }

  const ip = getClientIp(request.headers);
  try {
    // Counted before the password is checked, so parallel guesses are caught too.
    const limit = await consumeRateLimit(LOGIN_LIMIT, ip);
    if (!limit.allowed) {
      const minutes = Math.ceil(limit.retryAfterSeconds / 60);
      return NextResponse.json(
        {
          error: `Too many sign-in attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
        },
        { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } }
      );
    }

    if (!verifyCredentials(username, password)) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    await clearRateLimit(LOGIN_LIMIT, ip);
    const response = NextResponse.json({ authenticated: true, username });
    setAdminSessionCookie(response, username);
    return response;
  } catch (error) {
    // Without the database there is no attempt limit, so sign-in stays closed.
    console.error("Sign-in unavailable:", error);
    return NextResponse.json(
      { error: "Sign-in is unavailable right now. Please try again shortly." },
      { status: 503 }
    );
  }
}

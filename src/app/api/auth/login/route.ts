import { NextRequest, NextResponse } from "next/server";
import { setAdminSessionCookie, verifyCredentials } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      username?: string;
      password?: string;
    };

    const username = body.username?.trim() ?? "";
    const password = body.password ?? "";

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    if (!verifyCredentials(username, password)) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      authenticated: true,
      username,
    });
    setAdminSessionCookie(response, username);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Invalid login request" },
      { status: 400 }
    );
  }
}

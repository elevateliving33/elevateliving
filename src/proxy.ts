import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps old Fillout-style links working: `?entry_route=internal` (any casing,
 * e.g. `Entry_Route`) on the home page or the landlord landing page goes to the
 * team's call intake form. Everything else passes straight through, so both
 * pages stay fully static.
 */
export function proxy(request: NextRequest) {
  for (const [key, value] of request.nextUrl.searchParams) {
    if (key.toLowerCase() === "entry_route" && value.toLowerCase() === "internal") {
      return NextResponse.redirect(new URL("/intake", request.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/onboarding"],
};

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Team sign in | Elevate Living Estates",
  robots: { index: false, follow: false },
};

/**
 * Only allow same-site paths. Parsed the way a browser would, because it ignores
 * tabs and newlines and reads `/<tab>/evil.com` as `//evil.com`.
 */
function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  if (!next?.startsWith("/")) return "/admin";
  try {
    const base = "http://same-site.invalid";
    const url = new URL(next, base);
    // The second check catches paths such as `/.//evil.com`, which normalise to `//evil.com`.
    if (url.origin !== base || url.pathname.startsWith("//")) return "/admin";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/admin";
  }
}

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  const next = safeNext((await searchParams).next);
  const session = await getAdminSession();
  if (session) {
    redirect(next);
  }
  return <AdminLoginForm next={next} />;
}

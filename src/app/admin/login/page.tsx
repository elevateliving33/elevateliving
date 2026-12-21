import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Team sign in | Elevate Living Estates",
  robots: { index: false, follow: false },
};

/** Only allow same-site relative paths, never `//evil.com` or absolute URLs. */
function safeNext(value: string | string[] | undefined): string {
  const next = Array.isArray(value) ? value[0] : value;
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
    ? next
    : "/admin";
}

export default async function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  const next = safeNext((await searchParams).next);
  const session = await getAdminSession();
  if (session) {
    redirect(next);
  }
  return <AdminLoginForm next={next} />;
}

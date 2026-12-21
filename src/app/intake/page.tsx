import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LayoutDashboard, PhoneCall } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { CallIntakeForm } from "@/components/intake/CallIntakeForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Call intake | Elevate Living Estates",
  robots: { index: false, follow: false },
};

export default async function IntakePage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login?next=/intake");
  }

  return (
    <div className="min-h-screen bg-linen">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-900 text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-4">
            <Image src="/brand/elevate-logo-white.png" alt="Elevate Living Estates" width={1777} height={781} className="h-8 w-auto" />
            <span className="hidden h-6 w-px bg-white/20 sm:block" />
            <span className="hidden items-center gap-2 text-sm text-white/80 sm:inline-flex">
              <PhoneCall className="h-4 w-4 text-brand-300" aria-hidden />
              Internal call intake
            </span>
          </div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm text-white/85 ring-1 ring-white/20 transition hover:bg-white/10"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden />
            Dashboard
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
        <div className="mb-8 max-w-2xl">
          <h1 className="font-display font-medium tracking-tight text-4xl text-navy-900 sm:text-5xl">Log a landlord call</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">
            Same questions as the website form, on one page. Fill it in while you&apos;re on the call and
            submit to create the Dubsado project and Slack alert, exactly like a website enquiry.
          </p>
        </div>
        <CallIntakeForm username={session.username} />
      </main>
    </div>
  );
}

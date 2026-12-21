import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/AdminDashboard";

export const instant = false;

export const metadata: Metadata = {
  title: "Landlord leads | Elevate Living Estates",
  robots: { index: false, follow: false },
};

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const lead = (await searchParams).lead;
  return (
    <AdminDashboard
      username={session.username}
      initialLeadId={typeof lead === "string" ? lead : null}
    />
  );
}

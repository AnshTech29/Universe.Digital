import React from "react";
import { redirect } from "next/navigation";
import { requireAdminSession } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminSession();
  if (!admin) {
    redirect("/admin/login");
  }

  return <AdminShell adminName={admin.name}>{children}</AdminShell>;
}

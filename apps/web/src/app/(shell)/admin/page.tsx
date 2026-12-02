import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminView } from "@/components/admin/admin-view";

export const metadata: Metadata = {
  title: "Admin — NexForge AI",
  description:
    "Manage platform settings, users, access, integrations and governance for NexForge AI.",
};

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="nf-card p-6 text-[12px] text-muted">Loading admin…</div>}>
      <AdminView />
    </Suspense>
  );
}

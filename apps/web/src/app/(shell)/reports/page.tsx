import type { Metadata } from "next";
import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = {
  title: "Reports — NexForge AI",
  description:
    "Delivery outcomes, requirement traceability and cost per accepted release.",
};

export default function ReportsPage() {
  return <ReportsView />;
}

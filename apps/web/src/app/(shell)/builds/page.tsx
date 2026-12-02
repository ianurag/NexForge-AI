import type { Metadata } from "next";
import { BuildsView } from "@/components/builds/builds-view";

export const metadata: Metadata = {
  title: "Builds — NexForge AI",
  description:
    "Build, test and package applications with automated pipelines, agent collaboration and quality gates.",
};

export default function BuildsPage() {
  return <BuildsView environment="Production" />;
}

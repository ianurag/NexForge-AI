import type { Metadata } from "next";
import { CreateProjectWizard } from "@/components/projects/wizard/wizard";

export const metadata: Metadata = {
  title: "Create Project — NexForge AI",
  description:
    "Onboard a project with business requirements, repository and deployment configuration.",
};

export default function NewProjectPage() {
  return <CreateProjectWizard />;
}

import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { PublishWizard } from "./Wizard";

export const metadata: Metadata = { title: "New event" };

export default function NewEvent() {
  return (
    <>
      <PageHeader title="New event" description="Set it up in a few steps. You can save and come back at any point." />
      <PublishWizard />
    </>
  );
}

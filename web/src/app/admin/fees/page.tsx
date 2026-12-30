import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { FEES, featureSlots } from "@/lib/dash-data";
import { FeesForm } from "./FeesForm";

export const metadata: Metadata = { title: "Fees & slots" };

export default function FeesPage() {
  return (
    <>
      <PageHeader title="Fees & slots" description="What featuring costs, and what Nexventures keeps from each sale." />
      <FeesForm
        slots={featureSlots}
        fees={{ streamShare: FEES.streamPlatformShare * 100, serviceFee: FEES.ticketServiceFee * 100, commission: FEES.ticketCommission * 100 }}
      />
    </>
  );
}

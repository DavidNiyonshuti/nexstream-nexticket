import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { myEvents } from "@/lib/dash-data";
import { orders } from "@/lib/hub-data";
import { OrdersTable } from "./OrdersTable";

export const metadata: Metadata = { title: "Orders" };

export default function HubOrders() {
  return (
    <>
      <PageHeader title="Orders" description="Every order across your events. Amounts include the buyer's 5% service fee." />
      <OrdersTable orders={orders} events={myEvents.map((e) => ({ id: e.id, title: e.title }))} />
    </>
  );
}

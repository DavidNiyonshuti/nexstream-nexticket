import type { Metadata } from "next";
import { Card, PageHeader } from "@/components/dash/ui";

export const metadata: Metadata = { title: "Audit log" };

const log = [
  ["30 Dec, 17:42", "Jean Paul Habimana", "Approved featuring FR-2033 (Comedy Night, Coming up rail)"],
  ["30 Dec, 16:10", "Grace Uwera", "Verified partner Rwanda Cycling Federation"],
  ["30 Dec, 11:05", "Jean Paul Habimana", "Changed Search boost slot to Free"],
  ["29 Dec, 19:30", "System", "Payout batch PO-HU4819 sent (14 partners)"],
  ["29 Dec, 14:22", "Grace Uwera", "Rejected featuring FR-2032: rail full that week"],
  ["28 Dec, 09:48", "Jean Paul Habimana", "Suspended a stream for copyright review, then reinstated"],
  ["27 Dec, 18:03", "System", "Refunded 3 orders for Kigali Night Market (weather)"],
  ["26 Dec, 12:15", "Grace Uwera", "Approved organiser Rubavu Night Runs"],
];

export default function AuditPage() {
  return (
    <>
      <PageHeader title="Audit log" description="Every admin action, newest first." />
      <Card pad={false}>
        <ol className="divide-y divide-zinc-100">
          {log.map(([when, who, what]) => (
            <li key={when + what} className="flex flex-col gap-1 px-5 py-3 text-sm sm:flex-row sm:gap-6">
              <span className="tabular w-32 shrink-0 text-zinc-500">{when}</span>
              <span className="w-44 shrink-0 font-medium text-zinc-900">{who}</span>
              <span className="text-zinc-700">{what}</span>
            </li>
          ))}
        </ol>
      </Card>
    </>
  );
}

import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Badge, Card, PageHeader, Table, Td, Th, accentBtn, btn, btnSecondary, input, label } from "@/components/dash/ui";

export const metadata: Metadata = { title: "Settings" };

const team = [
  { name: "Aline Mukamana", email: "aline@nexlive.rw", role: "Owner", last: "Active now" },
  { name: "Eric Habimana", email: "eric@nexlive.rw", role: "Box office", last: "2 h ago" },
  { name: "Diane Uwase", email: "diane@nexlive.rw", role: "Scanner", last: "Yesterday" },
  { name: "Patrick Nkurunziza", email: "patrick@nexlive.rw", role: "Scanner", last: "Invited" },
];

const notifications = [
  { id: "sales", label: "Daily sales summary", on: true },
  { id: "soldout", label: "A tier sells out", on: true },
  { id: "refund", label: "Refund requested", on: true },
  { id: "payout", label: "Payout sent", on: true },
  { id: "featuring", label: "Featuring request reviewed", on: false },
];

export default function HubSettings() {
  return (
    <>
      <PageHeader title="Settings" description="Organisation, payouts and team" />
      <div className="max-w-3xl space-y-4">
        <Card title="Organisation profile" action={<button className={`${btn} ${accentBtn.hub}`}>Save</button>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="on">Name</label><input id="on" className={input} defaultValue="Nex Live" /></div>
            <div><label className={label} htmlFor="oe">Support email</label><input id="oe" type="email" className={input} defaultValue="hello@nexlive.rw" /></div>
            <div><label className={label} htmlFor="op">Phone</label><input id="op" className={input} defaultValue="+250 788 000 000" /></div>
            <div><label className={label} htmlFor="ot">TIN</label><input id="ot" className={input} defaultValue="108 492 117" /></div>
            <div className="sm:col-span-2"><label className={label} htmlFor="oa">Address</label><input id="oa" className={input} defaultValue="KG 7 Ave, Kigali Heights, Kigali" /></div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-zinc-500"><Badge tone="good">Verified</Badge> Shown on your event pages.</p>
        </Card>

        <Card title="Payout method" action={<button className={btnSecondary}>Change</button>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><p className={label}>Primary</p><p className="text-sm text-zinc-900">MTN MoMo ••5521</p></div>
            <div><p className={label}>Large payouts</p><p className="text-sm text-zinc-900">I&amp;M Bank ••41</p></div>
            <div><p className={label}>Schedule</p><p className="text-sm text-zinc-900">Weekly, Mondays</p></div>
          </div>
        </Card>

        <Card title="Team" description="Box office can sell and refund. Scanners can only check people in." pad={false}
          action={<button className={btnSecondary}><Plus className="size-4" />Invite</button>}>
          <Table>
            <thead><tr><Th>Member</Th><Th>Role</Th><Th>Last active</Th><Th /></tr></thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.email}>
                  <Td><span className="text-zinc-900">{m.name}</span><span className="block text-xs text-zinc-400">{m.email}</span></Td>
                  <Td>
                    {m.role === "Owner" ? <Badge>Owner</Badge> : (
                      <select className={`${input} h-8 w-32`} defaultValue={m.role} aria-label={`Role for ${m.name}`}>
                        <option>Box office</option><option>Scanner</option>
                      </select>
                    )}
                  </Td>
                  <Td className="text-zinc-500">{m.last}</Td>
                  <Td right>{m.role !== "Owner" && <button className="text-sm text-zinc-500 hover:text-[#b42324]">Remove</button>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card title="Email notifications">
          <ul className="divide-y divide-zinc-100">
            {notifications.map((n) => (
              <li key={n.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                <label htmlFor={`n-${n.id}`} className="text-sm text-zinc-700">{n.label}</label>
                <input id={`n-${n.id}`} type="checkbox" defaultChecked={n.on} className="size-4 accent-zinc-900" />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

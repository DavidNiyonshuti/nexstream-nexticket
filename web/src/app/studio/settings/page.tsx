import type { Metadata } from "next";
import { Smartphone, UserPlus } from "lucide-react";
import { Badge, Card, PageHeader, Table, Td, Th, accentBtn, btn, btnSecondary, input, label } from "@/components/dash/ui";

export const metadata: Metadata = { title: "Settings" };

const team = [
  { name: "Aline Mukamana", email: "aline@nexlive.rw", role: "Owner", last: "Today" },
  { name: "Eric Ndayisaba", email: "eric@nexlive.rw", role: "Producer", last: "Yesterday" },
  { name: "Grace Uwera", email: "grace@nexlive.rw", role: "Moderator", last: "3 days ago" },
];

export default function StudioSettings() {
  return (
    <>
      <PageHeader title="Settings" description="Channel profile, payouts and team." />

      <div className="space-y-4">
        <Card title="Channel profile">
          <form className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <div><label htmlFor="cn" className={label}>Channel name</label><input id="cn" className={input} defaultValue="Nex Live" /></div>
            <div><label htmlFor="ch" className={label}>Handle</label><input id="ch" className={input} defaultValue="nexlive" /></div>
            <div className="sm:col-span-2"><label htmlFor="cb" className={label}>Bio</label><textarea id="cb" rows={3} className={`${input} h-auto py-2`} defaultValue="Concerts and festivals from Kigali, live." /></div>
            <div><label htmlFor="ce" className={label}>Contact email</label><input id="ce" type="email" className={input} defaultValue="hello@nexlive.rw" /></div>
            <div><label htmlFor="cl" className={label}>Default language</label><select id="cl" className={input} defaultValue="en"><option value="en">English</option><option value="rw">Kinyarwanda</option><option value="fr">Français</option></select></div>
            <div className="sm:col-span-2"><button type="button" className={`${btn} ${accentBtn.studio}`}>Save changes</button></div>
          </form>
        </Card>

        <Card title="Payout method">
          <div className="flex flex-wrap items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-200"><Smartphone className="size-4 text-zinc-600" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">MTN MoMo ••5521 <Badge tone="good">Verified</Badge></p>
              <p className="text-xs text-zinc-500">Payouts every Monday. Minimum RWF 10,000.</p>
            </div>
            <button type="button" className={btnSecondary}>Change</button>
          </div>
        </Card>

        <Card title="Team" action={<button type="button" className={btnSecondary}><UserPlus className="size-4" />Invite</button>} pad={false}>
          <Table>
            <thead><tr><Th>Name</Th><Th>Role</Th><Th>Last active</Th><Th /></tr></thead>
            <tbody>
              {team.map((m) => (
                <tr key={m.email}>
                  <Td className="font-medium text-zinc-900">{m.name}<span className="block text-xs font-normal text-zinc-500">{m.email}</span></Td>
                  <Td>{m.role}</Td>
                  <Td>{m.last}</Td>
                  <Td right>{m.role !== "Owner" && <button type="button" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">Remove</button>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card title="Danger zone">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium">Delete channel</p>
              <p className="text-xs text-zinc-500">Removes streams, replays and pending payouts. This can’t be undone.</p>
            </div>
            <button type="button" className={`${btn} border border-[#f3c1c1] bg-white text-[#b42324] hover:bg-[#fdecec]`}>Delete channel</button>
          </div>
        </Card>
      </div>
    </>
  );
}

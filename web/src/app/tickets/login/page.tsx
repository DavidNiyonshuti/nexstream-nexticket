import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { img } from "@/lib/img";
import { LoginForm } from "@/components/LoginForm";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Sign in" };

export default function TicketsLogin() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 md:px-14">
        <Link href="/tickets" aria-label="NexTicket home" className="self-start">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="h-7 w-auto" />
        </Link>
        <div className="my-auto w-full max-w-sm py-12">
          <h1 className="font-nt-display text-4xl font-bold tracking-tight text-nt-forest">Welcome back</h1>
          <p className="mt-2 text-nt-muted">Your tickets, all in one place.</p>
          <LoginForm tone="light" redirect="/tickets" />
        </div>
      </div>
      <div className="relative hidden p-4 lg:block">
        <div className="relative size-full overflow-hidden rounded-3xl">
          <Image src={img("1501386761578-eac5c94b800a")} alt="" fill priority sizes="50vw" className="object-cover" />
        </div>
      </div>
    </div>
  );
}

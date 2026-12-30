import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = { title: "Admin sign in · Nexventures", robots: { index: false } };

/** Staff-only sign-in for the admin console (front end only). */
export default function AdminSignIn() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[#f9f9f9] px-5 font-[family-name:var(--font-inter)]">
      <div className="w-full max-w-sm rounded-xl border border-zinc-200 bg-white p-7">
        <p className="flex items-center gap-2 text-sm font-semibold text-zinc-900"><ShieldCheck className="size-4" />Nexventures admin</p>
        <h1 className="mt-5 text-xl font-semibold tracking-tight text-zinc-900">Sign in</h1>
        <p className="mt-1 text-sm text-zinc-500">Staff accounts only. Access is logged.</p>
        <LoginForm tone="light" redirect="/admin" />
      </div>
    </main>
  );
}

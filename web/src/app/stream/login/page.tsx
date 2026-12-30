import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { img } from "@/lib/img";
import { LoginForm } from "@/components/LoginForm";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Sign in" };

export default function StreamLogin() {
  return (
    <div className="relative grid min-h-dvh place-items-center px-5 py-16">
      <Image src={img("1517604931442-7e0c8ed2963c")} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-ns-bg/75" />
      <Link href="/stream" className="absolute left-5 top-6 md:left-12" aria-label="NexStream home">
        {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
        <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-6 w-auto" />
      </Link>
      <div className="relative w-full max-w-sm rounded-3xl bg-ns-bg/90 p-8 ring-1 ring-ns-border backdrop-blur-xl">
        <h1 className="font-ns-display text-3xl font-extrabold">Sign in</h1>
        <p className="mt-1 text-sm text-ns-muted">Pick up where you left off.</p>
        <LoginForm tone="dark" redirect="/stream" />
      </div>
    </div>
  );
}

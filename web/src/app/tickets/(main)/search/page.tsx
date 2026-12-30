import type { Metadata } from "next";
import { Suspense } from "react";
import { EventGridSkeleton } from "@/components/Skeletons";
import { SearchClient } from "./SearchClient";

export const metadata: Metadata = { title: "Search" };

// useSearchParams lives inside Suspense so the page shell stays static
export default function SearchPage() {
  return (
    <Suspense fallback={<EventGridSkeleton />}>
      <SearchClient />
    </Suspense>
  );
}

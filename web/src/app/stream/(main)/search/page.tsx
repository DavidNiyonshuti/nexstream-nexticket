import type { Metadata } from "next";
import { Suspense } from "react";
import { StreamGridSkeleton } from "@/components/Skeletons";
import { SearchView } from "./SearchView";

export const metadata: Metadata = { title: "Search" };

// The query lives in the URL (?q=&status=&topic=), read via useSearchParams inside Suspense.
export default function StreamSearchPage() {
  return (
    <Suspense fallback={<StreamGridSkeleton />}>
      <SearchView />
    </Suspense>
  );
}

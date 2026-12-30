/** Flat placeholders shown for the instant navigation shell. No gradients, just pulse. */

export function StreamDetailSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-[46vh] min-h-[320px] bg-ns-surface md:h-[62vh]" />
      <div className="mx-5 -mt-16 space-y-4 rounded-3xl bg-ns-bg p-6 ring-1 ring-ns-border md:mx-12 md:-mt-24 md:p-10">
        <div className="h-3 w-32 rounded bg-ns-surface-2" />
        <div className="h-12 w-2/3 rounded-lg bg-ns-surface-2" />
        <div className="h-4 w-1/2 rounded bg-ns-surface-2" />
        <div className="flex gap-3 pt-3"><div className="h-12 w-32 rounded-full bg-ns-surface-2" /><div className="size-12 rounded-full bg-ns-surface-2" /></div>
      </div>
    </div>
  );
}

export function StreamGridSkeleton() {
  return (
    <div className="animate-pulse px-5 pt-10 md:px-12">
      <div className="h-12 w-56 rounded-lg bg-ns-surface-2" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {Array.from({ length: 12 }, (_, i) => <div key={i} className="aspect-[2/3] rounded-xl bg-ns-surface" />)}
      </div>
    </div>
  );
}

export function PlayerSkeleton() {
  return <div className="fixed inset-0 bg-black" />;
}

export function EventSkeleton() {
  return (
    <div className="mx-auto grid max-w-7xl animate-pulse gap-8 px-5 pt-16 md:px-8 lg:grid-cols-[1fr_400px]">
      <div className="space-y-5">
        <div className="aspect-video rounded-3xl bg-nt-forest-50" />
        <div className="h-12 w-2/3 rounded-lg bg-nt-forest-50" />
        <div className="h-4 w-1/2 rounded bg-nt-forest-50" />
      </div>
      <div className="h-96 rounded-3xl bg-nt-surface ring-1 ring-nt-border" />
    </div>
  );
}

export function EventGridSkeleton() {
  return (
    <div className="mx-auto max-w-7xl animate-pulse px-5 pt-12 md:px-8">
      <div className="h-14 w-64 rounded-lg bg-nt-forest-50" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/3] rounded-2xl bg-nt-forest-50" />)}
      </div>
    </div>
  );
}

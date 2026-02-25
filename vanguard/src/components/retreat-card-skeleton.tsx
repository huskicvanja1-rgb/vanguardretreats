export function RetreatCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/60 bg-card">
      <div className="h-44 w-full animate-pulse bg-secondary" />
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="space-y-2">
          <div className="h-3 w-24 animate-pulse rounded bg-secondary" />
          <div className="h-5 w-40 animate-pulse rounded bg-secondary" />
          <div className="h-4 w-full animate-pulse rounded bg-secondary" />
        </div>
        <div className="flex gap-2">
          <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-secondary" />
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div className="h-4 w-28 animate-pulse rounded bg-secondary" />
          <div className="h-4 w-10 animate-pulse rounded bg-secondary" />
        </div>
      </div>
    </div>
  );
}

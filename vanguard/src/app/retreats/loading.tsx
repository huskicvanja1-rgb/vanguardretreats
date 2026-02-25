import { RetreatCardSkeleton } from "@/components/retreat-card-skeleton";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export default function RetreatsLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <RetreatCardSkeleton key={index} />
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { updateRetreat } from "@/app/admin/retreats/actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RetreatForm } from "@/components/admin/retreat-form";

export default async function EditRetreatPage({ params }: { params: { id: string } }) {
  await requireAdmin();
  const { id } = params;
  const retreat = await prisma.retreat.findUnique({
    where: { id },
    include: { images: { orderBy: { sortOrder: "asc" } } },
  });
  if (!retreat) notFound();

  const imageUrls = retreat.images.map((image) => image.url).join(", ");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <Link href="/admin/retreats" className="text-sm text-muted-foreground">
          ← Back to retreats
        </Link>
        <h1 className="mt-4 font-serif text-3xl">Edit retreat</h1>
        <div className="mt-6 rounded-2xl border border-border/60 bg-card p-6">
          <RetreatForm
            retreat={retreat}
            imageUrls={imageUrls}
            action={updateRetreat.bind(null, retreat.id)}
            submitLabel="Update retreat"
          />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

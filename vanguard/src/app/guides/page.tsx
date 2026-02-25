import Link from "next/link";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "Guides",
  description: "Insights on performance, longevity, and executive reset programs.",
};

export default async function GuidesPage() {
  const guides = await prisma.guide.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <SectionHeading
          eyebrow="Guides"
          title="Vanguard intelligence"
          description="Direct insights for leaders evaluating performance and longevity programs."
        />
        <div className="mt-8 grid gap-6">
          {guides.map((guide) => (
            <Link
              key={guide.id}
              href={`/guides/${guide.slug}`}
              className="rounded-2xl border border-border/60 bg-card p-6 transition hover:border-primary/60"
            >
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Guide</p>
              <h3 className="mt-3 text-xl font-semibold text-foreground">{guide.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{guide.excerpt}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

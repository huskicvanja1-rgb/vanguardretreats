import { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const renderContent = (content: string) => {
  return content.split("\n").map((line, index) => {
    if (line.startsWith("# ")) {
      return (
        <h1 key={index} className="font-serif text-4xl">
          {line.replace("# ", "")}
        </h1>
      );
    }
    if (line.startsWith("## ")) {
      return (
        <h2 key={index} className="mt-8 font-serif text-2xl">
          {line.replace("## ", "")}
        </h2>
      );
    }
    if (line.startsWith("- ")) {
      return (
        <p key={index} className="text-sm text-muted-foreground">
          • {line.replace("- ", "")}
        </p>
      );
    }
    if (!line.trim()) {
      return <div key={index} className="h-3" />;
    }
    return (
      <p key={index} className="text-sm text-muted-foreground">
        {line}
      </p>
    );
  });
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = await prisma.guide.findUnique({ where: { slug } });
  if (!guide) return { title: "Guide not found" };
  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: {
      canonical: `https://vanguardretreats.com/guides/${guide.slug}`,
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = await prisma.guide.findUnique({ where: { slug } });
  if (!guide) notFound();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <article className="space-y-4 rounded-2xl border border-border/60 bg-card p-8">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Guide</p>
          {renderContent(guide.content)}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

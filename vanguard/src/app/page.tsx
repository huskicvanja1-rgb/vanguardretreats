import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { RetreatCard } from "@/components/retreat-card";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const featuredRetreats = await prisma.retreat.findMany({
    where: { featured: true },
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { priceFrom: "desc" },
    take: 8,
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>
        <section className="relative flex min-h-[100vh] items-center justify-center overflow-hidden">
          {/* Video background */}
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source src="/hero.mp4" type="video/mp4" />
          </video>
          {/* Dark overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-background" />
          {/* Content */}
          <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-24">
            <div className="max-w-2xl space-y-6">
              <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
                Global premium marketplace
              </p>
              <h1 className="font-serif text-3xl leading-tight sm:text-5xl md:text-6xl">Vanguard Retreats</h1>
              <p className="text-lg text-muted-foreground">
                Curated Performance &amp; Longevity Retreats Worldwide.
              </p>
              <p className="text-sm text-muted-foreground">
                For executives, founders and high achievers seeking structured reset programs.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button asChild className="bg-primary text-primary-foreground">
                  <Link href="/retreats">Explore Retreats</Link>
                </Button>
                <Button asChild variant="outline" className="border-border/70 text-foreground">
                  <Link href="/apply">Request Private Match</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 py-16">
          <SectionHeading
            eyebrow="Categories"
            title="Precision programs for high-performance leaders"
            description="Structured retreats across performance, longevity, biohacking, and executive reset." 
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {[
              { label: "Performance", href: "/retreats/performance", desc: "Executive coaching, fitness periodization, and cognitive optimization." },
              { label: "Longevity", href: "/retreats/longevity", desc: "Anti-aging protocols, regenerative therapies, and healthspan programs." },
              { label: "Biohacking", href: "/retreats/biohacking", desc: "Cutting-edge tech, cryotherapy, neurofeedback, and optimization labs." },
              { label: "Executive Reset", href: "/retreats/executive-reset", desc: "Burnout recovery, digital detox, and structured decompression." },
            ].map((category) => (
              <Link
                key={category.href}
                href={category.href}
                className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground transition hover:border-primary/60"
              >
                <p className="text-base font-semibold text-foreground">{category.label}</p>
                <p className="mt-3">{category.desc}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-16">
          <div className="flex items-center justify-between gap-4">
            <SectionHeading
              eyebrow="Featured"
              title="Featured retreats"
              description="Select programs with verified partners and standout outcomes."
            />
            <Button asChild variant="outline" className="border-border/70 text-foreground">
              <Link href="/retreats">View all</Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredRetreats.length ? (
              featuredRetreats.map((retreat) => <RetreatCard key={retreat.id} retreat={retreat} />)
            ) : (
              <div className="col-span-full rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
                Featured retreats will appear here once the database is seeded.
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-16">
          <SectionHeading
            eyebrow="Process"
            title="How it works"
            description="A direct, concierge-free flow built for speed and precision."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Discover",
                body: "Filter performance, longevity, and executive reset programs by region, budget, and privacy.",
              },
              {
                title: "Request",
                body: "Submit a direct availability request or ask for a private match tailored to your calendar.",
              },
              {
                title: "Engage",
                body: "Partners respond with program details and availability. No phone calls required.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-border/60 bg-card p-6">
                <p className="text-base font-semibold text-foreground">{item.title}</p>
                <p className="mt-3 text-sm text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-6 pb-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border/60 bg-card px-8 py-10 md:flex-row md:items-center">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Partner with us</p>
              <h3 className="mt-3 font-serif text-3xl">List your retreat</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Featured placement, verified leads, and premium positioning for performance-driven operators.
              </p>
            </div>
            <Button asChild className="bg-primary text-primary-foreground">
              <Link href="/pricing">Partner plans</Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

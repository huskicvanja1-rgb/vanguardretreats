import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";

export const metadata: Metadata = {
  title: "About",
  description: "About Vanguard Retreats and our curated performance marketplace.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <SectionHeading
          eyebrow="About"
          title="Precision curation for high-performance leaders"
          description="Vanguard Retreats is a curated marketplace focused on performance and longevity retreats for executives, founders, and high achievers."
        />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">Our approach</p>
            <p className="mt-3">
              We partner with operators who deliver structured, outcome-focused programs. Every listing is assessed
              for program quality, operational rigor, and guest experience.
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
            <p className="text-base font-semibold text-foreground">No medical claims</p>
            <p className="mt-3">
              We are a marketplace, not a medical provider. Retreats focus on performance, recovery, and longevity
              support without clinical claims.
            </p>
          </div>
        </div>
        <div className="mt-10 rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
          <p className="text-base font-semibold text-foreground">Disclaimers</p>
          <p className="mt-3">
            Vanguard Retreats does not provide medical advice, diagnosis, or treatment. Guests should consult their
            healthcare provider before beginning any program.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

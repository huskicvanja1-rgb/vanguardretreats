import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { LeadForm } from "@/components/lead-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Request Private Match",
  description: "Request a private match for a tailored performance or longevity retreat.",
};

export default function ApplyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <SectionHeading
          eyebrow="Private match"
          title="Request a private match"
          description="Share your performance objectives and preferred window. We will curate a shortlist within 24 hours."
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <LeadForm type="PRIVATE_MATCH" ctaLabel="Submit request" />
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-sm font-semibold text-foreground">What happens next</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>• We review your criteria and shortlist 2-4 aligned retreats.</li>
                <li>• Partners respond with availability and program details.</li>
                <li>• You choose the program and proceed directly.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-sm font-semibold text-foreground">Lead delivery</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Your request is shared only with partners matching your profile.
              </p>
            </div>
          </div>
        </div>

        <section className="mt-16">
          <SectionHeading
            eyebrow="FAQ"
            title="Private match FAQ"
            description="Focused answers for high-performance clients."
          />
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="item-1">
              <AccordionTrigger>How fast is the response?</AccordionTrigger>
              <AccordionContent>We respond within one business day with a shortlist.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>Is there a fee for matching?</AccordionTrigger>
              <AccordionContent>No. The service is free for clients.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>Can I request multiple regions?</AccordionTrigger>
              <AccordionContent>Yes. Include preferred regions and we will curate accordingly.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </section>
      </main>
      <SiteFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: [
              {
                "@type": "Question",
                name: "How fast is the response?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "We respond within one business day with a shortlist.",
                },
              },
              {
                "@type": "Question",
                name: "Is there a fee for matching?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "No. The service is free for clients.",
                },
              },
              {
                "@type": "Question",
                name: "Can I request multiple regions?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. Include preferred regions and we will curate accordingly.",
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}

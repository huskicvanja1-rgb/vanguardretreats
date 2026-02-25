import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionHeading } from "@/components/section-heading";
import { PartnerApplicationForm } from "@/components/partner-application-form";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const metadata: Metadata = {
  title: "Partner Plans",
  description: "Partner plans for premium retreat operators.",
};

const plans = [
  {
    title: "Free Listing",
    price: "€0",
    description: "Basic profile with standard placement.",
    features: ["Marketplace listing", "Direct lead notifications", "Standard support"],
  },
  {
    title: "Featured",
    price: "€399/mo",
    description: "Premium placement and featured badge.",
    features: ["Top placement", "Featured badge", "Priority exposure"],
  },
  {
    title: "Pay-Per-Lead",
    price: "€75/verified lead",
    description: "Pay only for qualified, verified requests.",
    features: ["Verified lead delivery", "Lead validation", "Performance reporting"],
  },
  {
    title: "Enterprise",
    price: "Custom",
    description: "Multi-property and bespoke integration packages.",
    features: ["Custom placements", "API integrations", "Dedicated account"],
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <SectionHeading
          eyebrow="Partners"
          title="Partner plans"
          description="Premium positioning for operators delivering structured performance and longevity outcomes."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {plans.map((plan) => (
            <div key={plan.title} className="rounded-2xl border border-border/60 bg-card p-6">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{plan.title}</p>
              <p className="mt-3 text-2xl font-semibold text-foreground">{plan.price}</p>
              <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                {plan.features.map((feature) => (
                  <li key={feature}>• {feature}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-4">
            <SectionHeading
              eyebrow="Apply"
              title="Apply to list your retreat"
              description="Share your retreat details and we will follow up with onboarding steps."
            />
            <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
              <p className="text-base font-semibold text-foreground">Lead delivery + SLA</p>
              <ul className="mt-3 space-y-2">
                <li>• Leads are verified and matched to partner criteria.</li>
                <li>• Typical response window: 24 hours.</li>
                <li>• Payments and availability are managed directly with guests.</li>
              </ul>
            </div>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card p-6">
            <PartnerApplicationForm />
          </div>
        </div>

        <section className="mt-16">
          <SectionHeading
            eyebrow="FAQ"
            title="Partner FAQ"
            description="Answers for premium retreat operators."
          />
          <Accordion type="single" collapsible className="mt-6">
            <AccordionItem value="item-1">
              <AccordionTrigger>What qualifies as a verified lead?</AccordionTrigger>
              <AccordionContent>
                Verified leads include confirmed contact details and a stated budget window aligned with your listing.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How are leads delivered?</AccordionTrigger>
              <AccordionContent>
                Leads are delivered via email notification and available in the admin dashboard.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-3">
              <AccordionTrigger>Can I pause a campaign?</AccordionTrigger>
              <AccordionContent>
                Yes. You can pause featured placement or lead delivery at any time.
              </AccordionContent>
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
                name: "What qualifies as a verified lead?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Verified leads include confirmed contact details and a stated budget window aligned with your listing.",
                },
              },
              {
                "@type": "Question",
                name: "How are leads delivered?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Leads are delivered via email notification and available in the admin dashboard.",
                },
              },
              {
                "@type": "Question",
                name: "Can I pause a campaign?",
                acceptedAnswer: {
                  "@type": "Answer",
                  text: "Yes. You can pause featured placement or lead delivery at any time.",
                },
              },
            ],
          }),
        }}
      />
    </div>
  );
}

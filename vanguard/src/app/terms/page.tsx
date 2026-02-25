import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for Vanguard Retreats.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-border/60 bg-card p-8">
          <h1 className="font-serif text-3xl">Terms of Service</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            Vanguard Retreats provides a curated marketplace connecting clients with retreat partners. We do not
            provide medical services, guarantees, or warranties. Partner contracts and payments are executed
            directly between clients and partners.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            By using this platform, you agree to provide accurate information and use the service for lawful
            purposes.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

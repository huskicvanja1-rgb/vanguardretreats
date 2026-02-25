import { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for Vanguard Retreats.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-6 py-12">
        <div className="rounded-2xl border border-border/60 bg-card p-8">
          <h1 className="font-serif text-3xl">Privacy Policy</h1>
          <p className="mt-4 text-sm text-muted-foreground">
            We collect contact details submitted through our forms to connect you with retreat partners. We do not
            sell personal data. Data is retained only for operational purposes and partner communications.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            You may request deletion by contacting our team. We use standard security practices to protect data.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

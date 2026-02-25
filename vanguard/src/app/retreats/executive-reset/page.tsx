import { Metadata } from "next";
import { CATEGORY_LANDINGS } from "@/lib/seo";
import { CategoryListingPage } from "@/components/retreats/category-listing-page";

const landing = CATEGORY_LANDINGS.find((c) => c.slug === "executive-reset")!;

export const metadata: Metadata = {
  title: landing.metaTitle,
  description: landing.metaDescription,
  alternates: { canonical: `https://vanguardretreats.com/retreats/executive-reset` },
  openGraph: {
    title: landing.metaTitle,
    description: landing.metaDescription,
    url: "https://vanguardretreats.com/retreats/executive-reset",
  },
};

export default function ExecutiveResetPage() {
  return <CategoryListingPage landing={landing} />;
}

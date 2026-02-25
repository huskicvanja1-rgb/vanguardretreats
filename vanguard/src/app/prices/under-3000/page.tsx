import { Metadata } from "next";
import { PRICE_BUCKETS } from "@/lib/seo";
import { PriceListingPage } from "@/components/retreats/price-listing-page";

const bucket = PRICE_BUCKETS.find((b) => b.slug === "under-3000")!;

export const metadata: Metadata = {
  title: bucket.metaTitle,
  description: bucket.metaDescription,
  alternates: { canonical: "https://vanguardretreats.com/prices/under-3000" },
  openGraph: {
    title: bucket.metaTitle,
    description: bucket.metaDescription,
    url: "https://vanguardretreats.com/prices/under-3000",
  },
};

export default function Under3000Page() {
  return <PriceListingPage bucket={bucket} />;
}

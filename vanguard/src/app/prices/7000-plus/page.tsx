import { Metadata } from "next";
import { PRICE_BUCKETS } from "@/lib/seo";
import { PriceListingPage } from "@/components/retreats/price-listing-page";

const bucket = PRICE_BUCKETS.find((b) => b.slug === "7000-plus")!;

export const metadata: Metadata = {
  title: bucket.metaTitle,
  description: bucket.metaDescription,
  alternates: { canonical: "https://vanguardretreats.com/prices/7000-plus" },
  openGraph: {
    title: bucket.metaTitle,
    description: bucket.metaDescription,
    url: "https://vanguardretreats.com/prices/7000-plus",
  },
};

export default function Above7000Page() {
  return <PriceListingPage bucket={bucket} />;
}

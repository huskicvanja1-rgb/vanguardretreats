"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { Category, Currency, PriceUnit, PrivacyType, Region } from "@prisma/client";

const parseList = (value: FormDataEntryValue | null) =>
  typeof value === "string"
    ? value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
    : [];

export async function createRetreat(formData: FormData) {
  const name = String(formData.get("name") || "");
  const slug = String(formData.get("slug") || "");
  const shortDescription = String(formData.get("shortDescription") || "");
  const longDescription = String(formData.get("longDescription") || "");
  const categories = parseList(formData.get("categories")) as Category[];
  const region = formData.get("region") as Region;
  const country = String(formData.get("country") || "");
  const city = String(formData.get("city") || "");
  const priceFrom = Number(formData.get("priceFrom") || 0);
  const currency = formData.get("currency") as Currency;
  const priceUnit = formData.get("priceUnit") as PriceUnit;
  const durationMinDays = Number(formData.get("durationMinDays") || 1);
  const durationMaxDays = Number(formData.get("durationMaxDays") || 1);
  const privacyType = formData.get("privacyType") as PrivacyType;
  const accommodationType = String(formData.get("accommodationType") || "");
  const languages = parseList(formData.get("languages"));
  const highlights = parseList(formData.get("highlights"));
  const facilities = parseList(formData.get("facilities"));
  const includes = parseList(formData.get("includes"));
  const featured = formData.get("featured") === "on";
  const verified = formData.get("verified") === "on";
  const partnerName = String(formData.get("partnerName") || "");
  const partnerEmail = String(formData.get("partnerEmail") || "");
  const images = parseList(formData.get("images"));

  await prisma.retreat.create({
    data: {
      name,
      slug,
      shortDescription,
      longDescription,
      categories,
      region,
      country,
      city: city || null,
      priceFrom,
      currency,
      priceUnit,
      durationMinDays,
      durationMaxDays,
      privacyType,
      accommodationType,
      languages,
      highlights,
      facilities,
      includes,
      featured,
      verified,
      partnerName: partnerName || null,
      partnerEmail: partnerEmail || null,
      images: {
        create: images.map((url, index) => ({ url, alt: name, sortOrder: index + 1 })),
      },
    },
  });

  revalidatePath("/admin/retreats");
  revalidatePath("/retreats");
}

export async function updateRetreat(id: string, formData: FormData) {
  const name = String(formData.get("name") || "");
  const slug = String(formData.get("slug") || "");
  const shortDescription = String(formData.get("shortDescription") || "");
  const longDescription = String(formData.get("longDescription") || "");
  const categories = parseList(formData.get("categories")) as Category[];
  const region = formData.get("region") as Region;
  const country = String(formData.get("country") || "");
  const city = String(formData.get("city") || "");
  const priceFrom = Number(formData.get("priceFrom") || 0);
  const currency = formData.get("currency") as Currency;
  const priceUnit = formData.get("priceUnit") as PriceUnit;
  const durationMinDays = Number(formData.get("durationMinDays") || 1);
  const durationMaxDays = Number(formData.get("durationMaxDays") || 1);
  const privacyType = formData.get("privacyType") as PrivacyType;
  const accommodationType = String(formData.get("accommodationType") || "");
  const languages = parseList(formData.get("languages"));
  const highlights = parseList(formData.get("highlights"));
  const facilities = parseList(formData.get("facilities"));
  const includes = parseList(formData.get("includes"));
  const featured = formData.get("featured") === "on";
  const verified = formData.get("verified") === "on";
  const partnerName = String(formData.get("partnerName") || "");
  const partnerEmail = String(formData.get("partnerEmail") || "");
  const images = parseList(formData.get("images"));

  await prisma.retreat.update({
    where: { id },
    data: {
      name,
      slug,
      shortDescription,
      longDescription,
      categories,
      region,
      country,
      city: city || null,
      priceFrom,
      currency,
      priceUnit,
      durationMinDays,
      durationMaxDays,
      privacyType,
      accommodationType,
      languages,
      highlights,
      facilities,
      includes,
      featured,
      verified,
      partnerName: partnerName || null,
      partnerEmail: partnerEmail || null,
      images: {
        deleteMany: {},
        create: images.map((url, index) => ({ url, alt: name, sortOrder: index + 1 })),
      },
    },
  });

  revalidatePath("/admin/retreats");
  revalidatePath(`/retreats/${slug}`);
}

export async function deleteRetreat(id: string) {
  await prisma.retreat.delete({ where: { id } });
  revalidatePath("/admin/retreats");
  revalidatePath("/retreats");
}

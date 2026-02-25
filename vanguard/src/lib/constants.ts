import { Category, Region, Currency, PriceUnit, PrivacyType } from "@prisma/client";

export const CATEGORIES: { value: Category; label: string }[] = [
  { value: Category.PERFORMANCE, label: "Performance" },
  { value: Category.LONGEVITY, label: "Longevity" },
  { value: Category.BIOHACKING, label: "Biohacking" },
  { value: Category.EXECUTIVE_RESET, label: "Executive Reset" },
];

export const REGIONS: { value: Region; label: string }[] = [
  { value: Region.EUROPE, label: "Europe" },
  { value: Region.USA, label: "USA" },
  { value: Region.BALI, label: "Bali" },
  { value: Region.THAILAND, label: "Thailand" },
  { value: Region.DUBAI, label: "Dubai" },
  { value: Region.OTHER, label: "Other" },
];

export const CURRENCIES: { value: Currency; label: string }[] = [
  { value: Currency.EUR, label: "EUR" },
  { value: Currency.USD, label: "USD" },
  { value: Currency.GBP, label: "GBP" },
];

export const PRICE_UNITS: { value: PriceUnit; label: string }[] = [
  { value: PriceUnit.WEEK, label: "week" },
  { value: PriceUnit.PROGRAM, label: "program" },
  { value: PriceUnit.NIGHT, label: "night" },
];

export const PRIVACY_TYPES: { value: PrivacyType; label: string }[] = [
  { value: PrivacyType.PRIVATE, label: "Private" },
  { value: PrivacyType.GROUP, label: "Group" },
  { value: PrivacyType.BOTH, label: "Private or Group" },
];



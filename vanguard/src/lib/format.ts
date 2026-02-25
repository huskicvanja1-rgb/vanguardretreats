import { Currency, PriceUnit } from "@prisma/client";

export const formatCurrency = (value: number, currency: Currency) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatPriceUnit = (unit: PriceUnit) => {
  switch (unit) {
    case PriceUnit.WEEK:
      return "week";
    case PriceUnit.PROGRAM:
      return "program";
    case PriceUnit.NIGHT:
      return "night";
    default:
      return "program";
  }
};

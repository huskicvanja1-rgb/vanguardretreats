import { z } from "zod";

export const leadSchema = z.object({
  type: z.enum(["AVAILABILITY", "PRIVATE_MATCH"]),
  retreatId: z.string().optional().nullable(),
  name: z.string().min(2, "Name is required"),
  email: z.string().email("Valid email required"),
  country: z.string().min(2, "Country is required"),
  startDateFrom: z.string().optional().nullable(),
  startDateTo: z.string().optional().nullable(),
  budgetFrom: z.string().optional().nullable(),
  budgetTo: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  consent: z.literal(true, {
    errorMap: () => ({ message: "Consent is required" }),
  }),
});

export type LeadInput = z.infer<typeof leadSchema>;

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const leads = await prisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  const headers = [
    "id",
    "type",
    "retreatId",
    "name",
    "email",
    "country",
    "startDateFrom",
    "startDateTo",
    "budgetFrom",
    "budgetTo",
    "notes",
    "consent",
    "createdAt",
  ] as const;

  type LeadRecord = (typeof leads)[number];
  const rows = leads.map((lead) =>
    headers
      .map((key) => {
        const value = lead[key as keyof LeadRecord];
        return `"${value ?? ""}"`;
      })
      .join(",")
  );

  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": "attachment; filename=leads.csv",
    },
  });
}

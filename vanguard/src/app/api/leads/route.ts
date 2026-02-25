import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { leadSchema } from "@/lib/validation";
import { emailProvider } from "@/lib/email";
import { LeadType } from "@prisma/client";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = leadSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const lead = await prisma.lead.create({
      data: {
        type: data.type === "AVAILABILITY" ? LeadType.AVAILABILITY : LeadType.PRIVATE_MATCH,
        retreatId: data.retreatId || null,
        name: data.name,
        email: data.email,
        country: data.country,
        startDateFrom: data.startDateFrom ? new Date(data.startDateFrom) : null,
        startDateTo: data.startDateTo ? new Date(data.startDateTo) : null,
        budgetFrom: data.budgetFrom ? Number(data.budgetFrom) : null,
        budgetTo: data.budgetTo ? Number(data.budgetTo) : null,
        notes: data.notes || null,
        consent: data.consent,
      },
    });

    await emailProvider.send({
      to: "partners@vanguardretreats.com",
      subject: `New lead: ${lead.type}`,
      html: `<p>New lead received.</p><p>Name: ${lead.name}</p><p>Email: ${lead.email}</p><p>Country: ${lead.country}</p>`,
    });

    return NextResponse.json({ ok: true, id: lead.id });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unexpected error" }, { status: 500 });
  }
}

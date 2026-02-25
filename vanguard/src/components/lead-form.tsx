"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema, LeadInput } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const defaultValues: Partial<LeadInput> = {
  name: "",
  email: "",
  country: "",
  startDateFrom: "",
  startDateTo: "",
  budgetFrom: "",
  budgetTo: "",
  notes: "",
  consent: false as unknown as true,
};

type LeadFormProps = {
  type: "AVAILABILITY" | "PRIVATE_MATCH";
  retreatId?: string;
  ctaLabel?: string;
};

export function LeadForm({ type, retreatId, ctaLabel = "Submit" }: LeadFormProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const form = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      ...defaultValues,
      type,
      retreatId: retreatId || null,
    },
  });

  const onSubmit = async (values: LeadInput) => {
    setStatus("loading");
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (response.ok) {
      setStatus("success");
      form.reset({
        ...defaultValues,
        type,
        retreatId: retreatId || null,
      });
    } else {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
        <p className="text-base font-semibold text-foreground">Request received.</p>
        <p>We will connect you with the retreat partner shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <input type="hidden" value={type} {...form.register("type")} />
      {retreatId ? <input type="hidden" value={retreatId} {...form.register("retreatId")} /> : null}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...form.register("name")} />
          {form.formState.errors.name ? (
            <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...form.register("email")} />
          {form.formState.errors.email ? (
            <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
          ) : null}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="country">Country of residence</Label>
          <Input id="country" {...form.register("country")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes</Label>
          <Input id="notes" {...form.register("notes")} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDateFrom">Start window (from)</Label>
          <Input id="startDateFrom" type="date" {...form.register("startDateFrom")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="startDateTo">Start window (to)</Label>
          <Input id="startDateTo" type="date" {...form.register("startDateTo")} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="budgetFrom">Budget from</Label>
          <Input id="budgetFrom" type="number" {...form.register("budgetFrom")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="budgetTo">Budget to</Label>
          <Input id="budgetTo" type="number" {...form.register("budgetTo")} />
        </div>
      </div>
      <div className="flex items-start gap-3">
        <Checkbox
          id="consent"
          checked={form.watch("consent")}
          onCheckedChange={(checked) => form.setValue("consent", checked === true)}
        />
        <div className="space-y-1">
          <Label htmlFor="consent">I agree to be contacted about my request.</Label>
          {form.formState.errors.consent ? (
            <p className="text-xs text-destructive">{form.formState.errors.consent.message}</p>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" className="bg-primary text-primary-foreground" disabled={status === "loading"}>
          {status === "loading" ? "Submitting" : ctaLabel}
        </Button>
        {status === "error" ? (
          <p className="text-xs text-destructive">Something went wrong. Try again.</p>
        ) : null}
      </div>
    </form>
  );
}

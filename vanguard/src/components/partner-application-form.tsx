"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { leadSchema, LeadInput } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export function PartnerApplicationForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const form = useForm<LeadInput>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      type: "PRIVATE_MATCH",
      retreatId: null,
      name: "",
      email: "",
      country: "",
      notes: "Partner application",
      consent: false as unknown as true,
    },
  });

  const onSubmit = async (values: LeadInput) => {
    setStatus("loading");
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, notes: "Partner application" }),
    });

    if (response.ok) {
      setStatus("success");
      form.reset({
        type: "PRIVATE_MATCH",
        retreatId: null,
        name: "",
        email: "",
        country: "",
        notes: "Partner application",
        consent: false as unknown as true,
      });
    } else {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-border/60 bg-card p-6 text-sm text-muted-foreground">
        <p className="text-base font-semibold text-foreground">Application received.</p>
        <p>We will follow up with next steps for partner onboarding.</p>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <input type="hidden" value="PRIVATE_MATCH" {...form.register("type")} />
      <input type="hidden" value="Partner application" {...form.register("notes")} />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="partner-name">Name</Label>
          <Input id="partner-name" {...form.register("name")} />
          {form.formState.errors.name ? (
            <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>
          ) : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="partner-email">Email</Label>
          <Input id="partner-email" type="email" {...form.register("email")} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="partner-country">Country of operation</Label>
        <Input id="partner-country" {...form.register("country")} />
      </div>
      <div className="flex items-start gap-3">
        <Checkbox
          id="partner-consent"
          checked={form.watch("consent")}
          onCheckedChange={(checked) => form.setValue("consent", checked === true)}
        />
        <Label htmlFor="partner-consent">I agree to be contacted about partner onboarding.</Label>
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" className="bg-primary text-primary-foreground" disabled={status === "loading"}>
          {status === "loading" ? "Submitting" : "Apply to list"}
        </Button>
        {status === "error" ? (
          <p className="text-xs text-destructive">Something went wrong. Try again.</p>
        ) : null}
      </div>
    </form>
  );
}

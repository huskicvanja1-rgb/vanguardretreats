import { Retreat } from "@prisma/client";
import { CATEGORIES, REGIONS, CURRENCIES, PRICE_UNITS, PRIVACY_TYPES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type RetreatFormProps = {
  retreat?: Retreat;
  imageUrls?: string;
  action: (formData: FormData) => Promise<void>;
  submitLabel: string;
};

const listValue = (value?: string[] | null) => (value && value.length ? value.join(", ") : "");

export function RetreatForm({ retreat, imageUrls, action, submitLabel }: RetreatFormProps) {
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" defaultValue={retreat?.name || ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={retreat?.slug || ""} required />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="shortDescription">Short description</Label>
        <Textarea id="shortDescription" name="shortDescription" defaultValue={retreat?.shortDescription || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="longDescription">Long description</Label>
        <Textarea id="longDescription" name="longDescription" defaultValue={retreat?.longDescription || ""} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="categories">Categories (comma separated)</Label>
        <Input
          id="categories"
          name="categories"
          defaultValue={retreat?.categories?.join(", ") || ""}
          placeholder={CATEGORIES.map((item) => item.value).join(", ")}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="region">Region</Label>
          <select
            id="region"
            name="region"
            defaultValue={retreat?.region || REGIONS[0].value}
            className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          >
            {REGIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="country">Country</Label>
          <Input id="country" name="country" defaultValue={retreat?.country || ""} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={retreat?.city || ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="accommodationType">Accommodation type</Label>
          <Input id="accommodationType" name="accommodationType" defaultValue={retreat?.accommodationType || ""} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="priceFrom">Price from</Label>
          <Input id="priceFrom" name="priceFrom" type="number" defaultValue={retreat?.priceFrom || 0} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <select
            id="currency"
            name="currency"
            defaultValue={retreat?.currency || CURRENCIES[0].value}
            className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          >
            {CURRENCIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priceUnit">Price unit</Label>
          <select
            id="priceUnit"
            name="priceUnit"
            defaultValue={retreat?.priceUnit || PRICE_UNITS[0].value}
            className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
          >
            {PRICE_UNITS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="durationMinDays">Duration min days</Label>
          <Input id="durationMinDays" name="durationMinDays" type="number" defaultValue={retreat?.durationMinDays || 1} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="durationMaxDays">Duration max days</Label>
          <Input id="durationMaxDays" name="durationMaxDays" type="number" defaultValue={retreat?.durationMaxDays || 1} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="privacyType">Privacy type</Label>
        <select
          id="privacyType"
          name="privacyType"
          defaultValue={retreat?.privacyType || PRIVACY_TYPES[0].value}
          className="w-full rounded-md border border-border/70 bg-background px-3 py-2 text-sm text-foreground"
        >
          {PRIVACY_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="languages">Languages (comma separated)</Label>
        <Input id="languages" name="languages" defaultValue={listValue(retreat?.languages)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="highlights">Highlights (comma separated)</Label>
        <Textarea id="highlights" name="highlights" defaultValue={listValue(retreat?.highlights)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="facilities">Facilities (comma separated)</Label>
        <Textarea id="facilities" name="facilities" defaultValue={listValue(retreat?.facilities)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="includes">Includes (comma separated)</Label>
        <Textarea id="includes" name="includes" defaultValue={listValue(retreat?.includes)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="images">Image URLs (comma separated)</Label>
        <Textarea id="images" name="images" defaultValue={imageUrls || ""} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="partnerName">Partner name</Label>
          <Input id="partnerName" name="partnerName" defaultValue={retreat?.partnerName || ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="partnerEmail">Partner email</Label>
          <Input id="partnerEmail" name="partnerEmail" type="email" defaultValue={retreat?.partnerEmail || ""} />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" name="featured" defaultChecked={retreat?.featured} /> Featured
        </label>
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" name="verified" defaultChecked={retreat?.verified} /> Verified
        </label>
      </div>
      <Button type="submit" className="bg-primary text-primary-foreground">
        {submitLabel}
      </Button>
    </form>
  );
}

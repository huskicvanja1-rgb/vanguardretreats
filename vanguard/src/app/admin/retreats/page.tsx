import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { deleteRetreat } from "@/app/admin/retreats/actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";

export default async function AdminRetreatsPage() {
  await requireAdmin();
  const retreats = await prisma.retreat.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif text-3xl">Retreats</h1>
            <p className="text-sm text-muted-foreground">Manage retreat listings.</p>
          </div>
          <Button asChild className="bg-primary text-primary-foreground">
            <Link href="/admin/retreats/new">Add retreat</Link>
          </Button>
        </div>
        <div className="mt-8 overflow-hidden rounded-2xl border border-border/60 bg-card">
          <table className="w-full text-sm">
            <thead className="border-b border-border/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Name</th>
                <th className="px-4 py-3 text-left font-medium">Region</th>
                <th className="px-4 py-3 text-left font-medium">Featured</th>
                <th className="px-4 py-3 text-left font-medium">Verified</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {retreats.map((retreat) => (
                <tr key={retreat.id} className="border-b border-border/60">
                  <td className="px-4 py-3 text-foreground">{retreat.name}</td>
                  <td className="px-4 py-3 text-muted-foreground">{retreat.region}</td>
                  <td className="px-4 py-3 text-muted-foreground">{retreat.featured ? "Yes" : "No"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{retreat.verified ? "Yes" : "No"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-3">
                      <Link href={`/admin/retreats/${retreat.id}`} className="text-primary">
                        Edit
                      </Link>
                      <form action={async () => deleteRetreat(retreat.id)}>
                        <button type="submit" className="text-destructive">
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const categoryLinks = [
  { href: "/retreats/performance", label: "Performance" },
  { href: "/retreats/longevity", label: "Longevity" },
  { href: "/retreats/biohacking", label: "Biohacking" },
  { href: "/retreats/executive-reset", label: "Executive Reset" },
];

const navLinks = [
  { href: "/destinations", label: "Destinations" },
  { href: "/guides", label: "Guides" },
  { href: "/about", label: "About" },
  { href: "/pricing", label: "Partners" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="text-lg font-semibold tracking-[0.2em] text-foreground">
          VANGUARD RETREATS
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
          <div className="group relative">
            <Link href="/retreats" className="transition hover:text-foreground">
              Retreats
            </Link>
            <div className="pointer-events-none absolute left-1/2 top-full z-50 min-w-[180px] -translate-x-1/2 pt-2 opacity-0 transition-all group-hover:pointer-events-auto group-hover:opacity-100">
              <div className="rounded-xl border border-border/60 bg-card p-2 shadow-lg">
                <Link
                  href="/retreats"
                  className="block rounded-lg px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  All Retreats
                </Link>
                <div className="my-1 border-t border-border/40" />
                {categoryLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block rounded-lg px-3 py-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="outline" className="border-border/70 text-foreground">
            <Link href="/apply">Request Private Match</Link>
          </Button>
          <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
            <Link href="/retreats">Explore Retreats</Link>
          </Button>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="flex flex-col items-center justify-center gap-1.5 p-2 md:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          <span className={`block h-0.5 w-5 bg-foreground transition-all ${mobileOpen ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`block h-0.5 w-5 bg-foreground transition-all ${mobileOpen ? "opacity-0" : ""}`} />
          <span className={`block h-0.5 w-5 bg-foreground transition-all ${mobileOpen ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-border/40 bg-background px-6 pb-6 pt-4 md:hidden">
          <nav className="flex flex-col gap-4 text-sm">
            <Link href="/retreats" onClick={() => setMobileOpen(false)} className="font-semibold text-foreground">
              All Retreats
            </Link>
            {categoryLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="pl-4 text-muted-foreground transition hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-border/40" />
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-muted-foreground transition hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <div className="border-t border-border/40" />
            <div className="flex flex-col gap-3 pt-2">
              <Button asChild className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                <Link href="/retreats" onClick={() => setMobileOpen(false)}>Explore Retreats</Link>
              </Button>
              <Button asChild variant="outline" className="w-full border-border/70 text-foreground">
                <Link href="/apply" onClick={() => setMobileOpen(false)}>Request Private Match</Link>
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

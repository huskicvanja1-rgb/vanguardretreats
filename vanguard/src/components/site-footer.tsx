import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-6 py-12 text-sm text-muted-foreground sm:grid-cols-2 md:grid-cols-4">
        <div className="space-y-3">
          <p className="text-base font-semibold text-foreground">Vanguard Retreats</p>
          <p>
            Curated performance and longevity retreats for executives, founders, and high achievers.
          </p>
          <p className="text-xs">
            Disclaimers: Vanguard Retreats is a marketplace. We do not provide medical advice or
            treatment. Programs are performance and longevity oriented.
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-foreground">Categories</p>
          <ul className="space-y-1">
            <li>
              <Link href="/retreats/performance" className="hover:text-foreground">
                Performance Retreats
              </Link>
            </li>
            <li>
              <Link href="/retreats/longevity" className="hover:text-foreground">
                Longevity Retreats
              </Link>
            </li>
            <li>
              <Link href="/retreats/biohacking" className="hover:text-foreground">
                Biohacking Retreats
              </Link>
            </li>
            <li>
              <Link href="/retreats/executive-reset" className="hover:text-foreground">
                Executive Reset Retreats
              </Link>
            </li>
            <li>
              <Link href="/prices/under-3000" className="hover:text-foreground">
                Retreats Under $3,000
              </Link>
            </li>
            <li>
              <Link href="/prices/3000-7000" className="hover:text-foreground">
                Retreats $3,000 – $7,000
              </Link>
            </li>
            <li>
              <Link href="/prices/7000-plus" className="hover:text-foreground">
                Luxury Retreats $7,000+
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-foreground">Company</p>
          <ul className="space-y-1">
            <li>
              <Link href="/about" className="hover:text-foreground">
                About
              </Link>
            </li>
            <li>
              <Link href="/pricing" className="hover:text-foreground">
                Partner Plans
              </Link>
            </li>
            <li>
              <Link href="/guides" className="hover:text-foreground">
                Guides
              </Link>
            </li>
            <li>
              <Link href="/destinations" className="hover:text-foreground">
                Destinations
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-2">
          <p className="text-base font-semibold text-foreground">Legal</p>
          <ul className="space-y-1">
            <li>
              <Link href="/privacy" className="hover:text-foreground">
                Privacy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-foreground">
                Terms
              </Link>
            </li>
          </ul>
          <p className="text-xs mt-4">
            © {new Date().getFullYear()} Vanguard Retreats. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

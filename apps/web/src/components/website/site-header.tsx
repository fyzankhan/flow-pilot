import Link from "next/link";
import { Menu, Workflow } from "lucide-react";
import { Button } from "@/components/ui/button";

const links = [
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Workflow className="h-4 w-4" />
          </span>
          FlowPilot
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex" aria-label="Main navigation">
          {links.map((link) => (
            <Link key={link.href} className="transition-colors hover:text-foreground" href={link.href}>
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/login">Open workspace</Link>
          </Button>
          <details className="relative md:hidden">
            <summary className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-md border text-muted-foreground hover:bg-muted [&::-webkit-details-marker]:hidden">
              <Menu className="h-4 w-4" aria-label="Open menu" />
            </summary>
            <div className="absolute right-0 top-11 w-48 rounded-lg border bg-background p-2 shadow-lg">
              {links.map((link) => (
                <Link key={link.href} className="block rounded-md px-3 py-2 text-sm hover:bg-muted" href={link.href}>
                  {link.label}
                </Link>
              ))}
              <Link className="mt-1 block rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground" href="/login">
                Open workspace
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

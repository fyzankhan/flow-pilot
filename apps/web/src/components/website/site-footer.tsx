import Link from "next/link";
import { Workflow } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link href="/" className="flex items-center gap-2 font-semibold text-foreground">
            <Workflow className="h-4 w-4" />
            FlowPilot
          </Link>
          <p className="mt-2">Clarity for every automated operation.</p>
        </div>
        <nav className="flex flex-wrap gap-5" aria-label="Footer navigation">
          <Link href="/features" className="hover:text-foreground">Features</Link>
          <Link href="/pricing" className="hover:text-foreground">Pricing</Link>
          <Link href="/contact" className="hover:text-foreground">Contact</Link>
          <Link href="/login" className="hover:text-foreground">Admin sign in</Link>
        </nav>
      </div>
    </footer>
  );
}

import { Music, Search } from "lucide-react";
import Link from "next/link";

const navLinks = [
  { href: "/lagu", label: "Lagu" },
  { href: "/grup", label: "Grup" },
];

/** Slim top bar. On mobile, navigation lives in PublicBottomNav. */
export function PublicNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Music className="h-5 w-5 text-primary" />
          <span>E-Qosidah</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/pencarian"
            className="inline-flex h-9 w-56 items-center gap-2 rounded-lg border px-3 text-sm text-muted-foreground hover:bg-muted"
          >
            <Search className="h-4 w-4" />
            Cari lagu…
          </Link>
        </nav>
      </div>
    </header>
  );
}

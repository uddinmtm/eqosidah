import { Music } from "lucide-react";
import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t bg-muted">
      <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
        <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <Music className="h-5 w-5 text-primary" />
            <span>E-Qosidah</span>
          </Link>
          <nav className="flex gap-6 text-sm text-muted-foreground">
            <Link href="/lagu" className="hover:text-foreground transition-colors">
              Lagu
            </Link>
            <Link href="/grup" className="hover:text-foreground transition-colors">
              Grup
            </Link>
          </nav>
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} E-Qosidah. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

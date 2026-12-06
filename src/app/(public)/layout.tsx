import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { PublicBottomNav } from "@/components/layout/public-bottom-nav";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <PublicNavbar />
      <main className="flex-1">{children}</main>
      <PublicFooter />
      <PublicBottomNav />
    </div>
  );
}

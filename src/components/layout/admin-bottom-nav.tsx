"use client";

import { LayoutDashboard, LogOut, Music, Users } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/lagu", label: "Lagu", icon: Music },
  { href: "/admin/grup", label: "Grup", icon: Users },
];

export function AdminBottomNav() {
  return (
    <BottomNav
      items={items}
      extra={
        <form action="/api/logout" method="POST" className="flex flex-1">
          <button
            type="submit"
            className="flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium text-muted-foreground active:text-destructive"
          >
            <LogOut className="h-5 w-5" />
            Keluar
          </button>
        </form>
      }
    />
  );
}

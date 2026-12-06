"use client";

import { Home, Music, Search, Users } from "lucide-react";
import { BottomNav } from "@/components/layout/bottom-nav";

const items = [
  { href: "/", label: "Beranda", icon: Home, exact: true },
  { href: "/pencarian", label: "Cari", icon: Search },
  { href: "/lagu", label: "Lagu", icon: Music },
  { href: "/grup", label: "Grup", icon: Users },
];

export function PublicBottomNav() {
  return <BottomNav items={items} />;
}

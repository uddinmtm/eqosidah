import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  value: number;
  label: string;
  className?: string;
}

export function StatCard({ icon: Icon, value, label, className }: StatCardProps) {
  return (
    <div className={cn("flex flex-col items-center gap-2 rounded-lg border p-6 text-center", className)}>
      <Icon className="h-8 w-8 text-primary" />
      <span className="text-3xl font-bold">{value.toLocaleString("id-ID")}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </div>
  );
}

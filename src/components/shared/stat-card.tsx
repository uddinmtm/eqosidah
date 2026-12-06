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
    <div className={cn("flex flex-col items-center gap-1 rounded-lg border p-3 text-center md:gap-2 md:p-6", className)}>
      <Icon className="h-5 w-5 text-primary md:h-8 md:w-8" />
      <span className="text-xl font-bold md:text-3xl">{value.toLocaleString("id-ID")}</span>
      <span className="text-xs leading-tight text-muted-foreground md:text-sm">{label}</span>
    </div>
  );
}

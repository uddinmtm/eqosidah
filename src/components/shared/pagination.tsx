"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  className,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (pages[pages.length - 1] !== "...") {
      pages.push("...");
    }
  }

  return (
    <nav className={cn("flex items-center justify-center gap-1", className)}>
      {currentPage > 1 ? (
        <Link
          href={`${basePath}?page=${currentPage - 1}`}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-sm hover:bg-muted"
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-sm opacity-50">
          <ChevronLeft className="h-4 w-4" />
        </span>
      )}

      {pages.map((page, i) =>
        page === "..." ? (
          <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">
            ...
          </span>
        ) : page === currentPage ? (
          <span
            key={page}
            className="inline-flex size-8 items-center justify-center rounded-lg bg-primary text-sm font-medium text-primary-foreground"
          >
            {page}
          </span>
        ) : (
          <Link
            key={page}
            href={`${basePath}?page=${page}`}
            className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-sm hover:bg-muted"
          >
            {page}
          </Link>
        )
      )}

      {currentPage < totalPages ? (
        <Link
          href={`${basePath}?page=${currentPage + 1}`}
          className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-sm hover:bg-muted"
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className="inline-flex size-8 items-center justify-center rounded-lg border border-border text-sm opacity-50">
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}

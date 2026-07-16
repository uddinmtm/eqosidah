import { cn } from "@/lib/utils";

interface LyricsDisplayProps {
  lyrics: string;
  className?: string;
}

const arabicPattern = /[\u0600-\u06FF\u0750-\u077F]/;

function isArabicLine(line: string): boolean {
  return arabicPattern.test(line);
}

export function LyricsDisplay({ lyrics, className }: LyricsDisplayProps) {
  const lines = lyrics.split("\n");

  return (
    <div className={cn("space-y-1", className)}>
      {lines.map((line, i) => (
        <p
          key={i}
          dir={isArabicLine(line) ? "rtl" : "ltr"}
          className={cn(
            "text-base leading-relaxed md:text-lg",
            isArabicLine(line) && "font-arabic text-right"
          )}
        >
          {line || "\u00A0"}
        </p>
      ))}
    </div>
  );
}

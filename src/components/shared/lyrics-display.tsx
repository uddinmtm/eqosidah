import { cn } from "@/lib/utils";
import { hasArabic } from "@/lib/utils/arabic";

interface LyricsDisplayProps {
  lyrics: string;
  className?: string;
}

/**
 * Lyrics are mostly Arabic, often mixed with Latin transliteration or
 * translation lines, so direction is decided per line: Arabic lines are
 * RTL with a larger Naskh face and extra line height for harakat.
 */
export function LyricsDisplay({ lyrics, className }: LyricsDisplayProps) {
  const lines = lyrics.replace(/\r\n?/g, "\n").split("\n");
  const arabicCount = lines.filter(hasArabic).length;
  const mostlyArabic = arabicCount > 0 && arabicCount >= lines.filter((l) => l.trim()).length / 2;

  return (
    <div dir={mostlyArabic ? "rtl" : "ltr"} className={cn("space-y-1", className)}>
      {lines.map((line, i) => {
        const arabic = hasArabic(line);
        return (
          <p
            key={i}
            dir={arabic ? "rtl" : "auto"}
            lang={arabic ? "ar" : undefined}
            className={cn(
              "text-start",
              arabic
                ? "font-arabic text-[1.375rem] leading-[2.1] md:text-2xl"
                : cn(
                    "text-[17px] leading-relaxed md:text-lg",
                    // Latin lines inside Arabic lyrics are usually transliteration/translation.
                    mostlyArabic && "text-muted-foreground"
                  )
            )}
          >
            {line || " "}
          </p>
        );
      })}
    </div>
  );
}

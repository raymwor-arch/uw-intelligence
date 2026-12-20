import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { OVERALL_PAIR } from "@/lib/uw/brief";
import type { Overall } from "@/lib/uw/types";

export function Bi({ zh, en, className }: { zh: ReactNode; en: ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-6 md:grid-cols-2 md:gap-0", className)}>
      <div lang="zh-Hant" className="min-w-0 md:pr-8">{zh}</div>
      <div lang="en" className="min-w-0 md:border-l md:border-line md:pl-8">{en}</div>
    </div>
  );
}

const TONE: Record<Overall, string> = {
  REFERRAL_REQUIRED: "bg-terra-bg text-terra",
  NEEDS_REVIEW: "bg-amber-bg text-amber",
  NO_TRIGGER_IDENTIFIED: "bg-sage-bg text-sage",
};

export function OverallMark({ overall, lang = "both" }: { overall: Overall | null; lang?: "zh" | "en" | "both" }) {
  if (!overall) return null;
  const pair = OVERALL_PAIR[overall];
  const label = lang === "both" ? `${pair.zh} · ${pair.en}` : pair[lang];
  return (
    <span className={cn("inline-flex min-h-7 items-center rounded-md px-2 text-xs font-medium", TONE[overall])}>
      {label}
    </span>
  );
}

import type { FactValue, Outcome, Overall } from "./types.ts";

export function formatHkd(value: number): string {
  return `HKD ${new Intl.NumberFormat("en-HK", { maximumFractionDigits: 0 }).format(value)}`;
}

export function formatValue(value: FactValue, unit?: string): string {
  if (value === null || value === "") return "Missing";
  if (typeof value === "number" && unit === "HKD") return formatHkd(value);
  if (typeof value === "number" && unit === "percent") return `${value}%`;
  if (typeof value === "number" && unit) return `${value} ${unit}`;
  return String(value);
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return `${new Intl.DateTimeFormat("en-HK", {
    timeZone: "Asia/Hong_Kong",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date)} HKT`;
}

export function formatDay(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00+08:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return `${new Intl.DateTimeFormat("en-HK", {
    timeZone: "Asia/Hong_Kong",
    dateStyle: "medium",
  }).format(date)} (Hong Kong)`;
}

export const OUTCOME_LABEL: Record<Outcome, string> = {
  TRIGGERED: "Referral triggered",
  NOT_TRIGGERED: "Not triggered",
  UNKNOWN: "Unknown",
  NOT_APPLICABLE: "Not applicable",
  CONFLICT: "Conflict — review",
};

export const OVERALL_LABEL: Record<Overall, string> = {
  REFERRAL_REQUIRED: "Referral required",
  NEEDS_REVIEW: "Needs review",
  NO_TRIGGER_IDENTIFIED: "No trigger identified",
};

export const OUTCOME_ZH: Record<Outcome, string> = {
  TRIGGERED: "轉介已觸發",
  NOT_TRIGGERED: "沒有觸發",
  UNKNOWN: "未知",
  NOT_APPLICABLE: "不適用",
  CONFLICT: "衝突，要覆核",
};

export const OVERALL_ZH: Record<Overall, string> = {
  REFERRAL_REQUIRED: "要轉介",
  NEEDS_REVIEW: "要覆核",
  NO_TRIGGER_IDENTIFIED: "未見觸發",
};

export const OVERALL_NOTE_ZH: Record<Overall, string> = {
  REFERRAL_REQUIRED: "一項已核實的必查條件成立。這不是承保、拒絕或批核。",
  NEEDS_REVIEW: "有必查項目未知、衝突或被擋住。這不是通過。",
  NO_TRIGGER_IDENTIFIED: "這套示範規則裡，適用的必查都跑完而且沒有觸發。這不是核保批核。",
};

export const OVERALL_NOTE: Record<Overall, string> = {
  REFERRAL_REQUIRED: "A verified mandatory condition is met. This is not a decision to bind, decline or approve.",
  NEEDS_REVIEW: "Something mandatory is unknown, conflicting or blocked. That is not a clearance.",
  NO_TRIGGER_IDENTIFIED: "Every applicable mandatory check in this demo ruleset completed without a trigger. This is not an underwriting approval.",
};

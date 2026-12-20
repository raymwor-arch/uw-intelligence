import type { FieldDef, Lob } from "./types.ts";

export const FIELDS: FieldDef[] = [
  { field: "insuredName", label: "Proposer (fictional)", type: "text", lobs: ["Any"], prompt: "Who is the fictional proposer?" },
  { field: "businessDescription", label: "Business description", type: "text", lobs: ["Any"], prompt: "What does the fictional business do?" },
  { field: "transactionType", label: "Transaction", type: "enum", options: ["new", "renewal", "endorsement"], lobs: ["Any"], prompt: "Is this new business, a renewal or an endorsement?" },
  { field: "grossUnderwritingLimitHKD", label: "Gross underwriting limit", type: "number", unit: "HKD", lobs: ["Any"], prompt: "What is the gross underwriting limit in HKD?" },
  { field: "exposureBasis", label: "Exposure basis", type: "enum", options: ["insured-exposure", "axa-share", "unclear"], lobs: ["Any"], prompt: "Is the figure 100% of insured exposure, AXA share, or unclear?" },
  { field: "occupancy", label: "Occupancy", type: "enum", options: ["warehouse", "industrial", "logistics", "office", "mixed", "retail"], lobs: ["Property", "SME Package"], prompt: "What is the occupancy?" },
  { field: "constructionClass", label: "Construction class", type: "enum", options: ["concrete", "steel-protected", "timber", "combustible-panel"], lobs: ["Property"], prompt: "What is the construction class of the building?" },
  { field: "fireProtection", label: "Fire protection", type: "enum", options: ["sprinklered", "alarm-only", "none"], lobs: ["Property"], prompt: "What fire protection is installed: sprinklers, alarm only, or none?" },
  { field: "location", label: "Location", type: "text", lobs: ["Property", "SME Package"], prompt: "Where is the risk located?" },
  { field: "occupation", label: "Occupation", type: "text", lobs: ["EC"], prompt: "What is the EC occupation?" },
  { field: "annualWageRollHKD", label: "Annual wage roll", type: "number", unit: "HKD", lobs: ["EC"], prompt: "What is the annual wage roll in HKD?" },
  { field: "employeeCount", label: "Employee count", type: "number", unit: "count", lobs: ["EC"], prompt: "How many employees are declared?" },
  { field: "lossRatioPercent", label: "Incurred loss ratio", type: "number", unit: "percent", lobs: ["EC"], prompt: "What is the incurred loss ratio in percent, not as a 0–1 ratio?" },
  { field: "earnedPremiumHKD", label: "Earned premium (denominator)", type: "number", unit: "HKD", lobs: ["EC"], prompt: "What earned premium is the loss ratio based on?" },
  { field: "largeLossCount", label: "Large-loss count", type: "number", unit: "count", lobs: ["EC"], prompt: "How many individual losses above the demo large-loss definition occurred?" },
  { field: "yearsOnRisk", label: "Years on risk", type: "number", unit: "years", lobs: ["EC"], prompt: "How many completed years on risk are documented?" },
  { field: "documentedRehab", label: "Documented rehabilitation plan", type: "enum", options: ["yes", "no"], lobs: ["EC"], prompt: "Is a rehabilitation plan documented?" },
  { field: "trade", label: "Trade", type: "text", lobs: ["SME Package"], prompt: "What is the trade?" },
  { field: "hazardousStorage", label: "Hazardous storage", type: "enum", options: ["yes", "no"], lobs: ["SME Package"], prompt: "Is hazardous storage present?" },
  { field: "hazardousQuantityKg", label: "Hazardous quantity", type: "number", unit: "kg", lobs: ["SME Package"], prompt: "What is the hazardous quantity in kilograms?" },
  { field: "hazardousLicensed", label: "Hazardous goods licensed", type: "enum", options: ["yes", "no"], lobs: ["SME Package"], prompt: "Is the hazardous storage licensed?" },
  { field: "profession", label: "Profession", type: "text", lobs: ["Professional Liability"], prompt: "What profession is proposed?" },
  { field: "manuscriptExtension", label: "Manuscript extension", type: "enum", options: ["yes", "no"], lobs: ["Professional Liability"], prompt: "Is there a manuscript coverage extension?" },
  { field: "wordingStatus", label: "Wording status", type: "enum", options: ["reviewed", "not-reviewed", "ambiguous"], lobs: ["Professional Liability"], prompt: "Has Technical UW reviewed the manuscript wording: reviewed, not reviewed, or still ambiguous?" },
  { field: "claimsMade", label: "Claims-made", type: "enum", options: ["yes", "no"], lobs: ["Professional Liability"], prompt: "Is the cover claims-made?" },
  { field: "retroactiveDate", label: "Retroactive date", type: "date", lobs: ["Professional Liability"], prompt: "What retroactive date is documented?" },
  { field: "priorContinuity", label: "Prior continuity", type: "enum", options: ["documented", "gap", "none"], lobs: ["Professional Liability"], prompt: "Is prior continuity documented, a gap, or absent?" },
];

export function fieldsFor(lob: Lob): FieldDef[] {
  return FIELDS.filter((field) => field.lobs.includes("Any") || field.lobs.includes(lob));
}

export function fieldDef(field: string): FieldDef | undefined {
  return FIELDS.find((item) => item.field === field);
}

export const FOLLOW_UPS: Record<string, string> = Object.fromEntries(
  FIELDS.map((field) => [field.field, field.prompt]),
);

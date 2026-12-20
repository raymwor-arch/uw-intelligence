import type { AccountFile, CaseRecord, Finding, IntakeIntent, Lob, Overall } from "./types.ts";

export const LOB_PAIR: Record<Lob, { zh: string; en: string }> = {
  Property: { zh: "財產", en: "Property" },
  EC: { zh: "僱員補償", en: "Employees' compensation" },
  "SME Package": { zh: "中小企套餐", en: "SME package" },
  "Professional Liability": { zh: "專業責任", en: "Professional liability" },
  General: { zh: "一般", en: "General" },
};

export const INTENT_PAIR: Record<IntakeIntent, { zh: string; en: string }> = {
  renewal: { zh: "續保", en: "Renewal" },
  "new-quote": { zh: "新報價", en: "New quote" },
  questionnaire: { zh: "問卷", en: "Questionnaire" },
};

export const OVERALL_PAIR: Record<Overall, { zh: string; en: string }> = {
  REFERRAL_REQUIRED: { zh: "要轉介", en: "Refer" },
  NEEDS_REVIEW: { zh: "要覆核", en: "Review" },
  NO_TRIGGER_IDENTIFIED: { zh: "未見觸發", en: "No trigger" },
};

const FIELD_PAIR: Record<string, { zh: string; en: string }> = {
  insuredName: { zh: "投保人", en: "Insured" },
  businessDescription: { zh: "業務", en: "Business" },
  transactionType: { zh: "新保或續保", en: "New or renewal" },
  grossUnderwritingLimitHKD: { zh: "保額", en: "Limit" },
  exposureBasis: { zh: "保額是全數還是份額", en: "Whether the limit is 100% or a share" },
  occupancy: { zh: "佔用性質", en: "Occupancy" },
  constructionClass: { zh: "建築", en: "Construction" },
  fireProtection: { zh: "消防", en: "Fire protection" },
  location: { zh: "地點", en: "Location" },
  occupation: { zh: "工種", en: "Occupation" },
  annualWageRollHKD: { zh: "年薪酬", en: "Wage roll" },
  employeeCount: { zh: "僱員人數", en: "Employee count" },
  lossRatioPercent: { zh: "賠付率", en: "Loss ratio" },
  earnedPremiumHKD: { zh: "滿期保費", en: "Earned premium" },
  largeLossCount: { zh: "大額賠案次數", en: "Large-loss count" },
  yearsOnRisk: { zh: "承保年數", en: "Years on risk" },
  documentedRehab: { zh: "有沒有復康計劃", en: "Rehabilitation plan" },
  trade: { zh: "行業", en: "Trade" },
  hazardousStorage: { zh: "有沒有危險品", en: "Hazardous storage" },
  hazardousQuantityKg: { zh: "危險品數量", en: "Hazardous quantity" },
  hazardousLicensed: { zh: "危險品有沒有牌", en: "Hazardous goods licence" },
  profession: { zh: "專業", en: "Profession" },
  manuscriptExtension: { zh: "有沒有手稿延伸", en: "Manuscript extension" },
  wordingStatus: { zh: "措辭是否已覆核", en: "Wording review" },
  claimsMade: { zh: "是不是索償發生制", en: "Claims-made basis" },
  retroactiveDate: { zh: "追溯日", en: "Retroactive date" },
  priorContinuity: { zh: "過往連續性", en: "Prior continuity" },
};

const RULE_PAIR: Record<string, { zh: string; en: string }> = {
  "DEMO-REF-AUTH-TECH": {
    zh: "財產保額高過示範權限，要技術核保看。",
    en: "The property limit is above the demo authority. Technical underwriting should see it.",
  },
  "DEMO-REF-AUTH-LOCAL": {
    zh: "另一份示範文件把同一保額指向本地桌。兩份都有效，沒有先後。",
    en: "Another demo document sends the same limit to the local desk. Both are active, and neither comes first.",
  },
  "DEMO-REF-PROP-CONSTRUCTION": {
    zh: "倉庫類建築是木或易燃板，要財產桌看。",
    en: "Warehouse construction is timber or combustible panel. Property should see it.",
  },
  "DEMO-REF-PROP-SPRINKLER": {
    zh: "保額高過示範線，而且沒有花灑，要財產桌看。",
    en: "The limit is above the demo line and there are no sprinklers. Property should see it.",
  },
  "DEMO-REF-EC-LR": {
    zh: "僱員補償賠付率高過 65%，而且不符合示範豁免。",
    en: "The EC loss ratio is above 65%, and the demo exception does not apply.",
  },
  "DEMO-REF-EC-LARGE": {
    zh: "大額賠案次數高過示範線。",
    en: "The large-loss count is above the demo line.",
  },
  "DEMO-REF-SME-HAZ": {
    zh: "有危險品存放，而且不符合示範的牌照和數量豁免。",
    en: "Hazardous storage is present, and the demo licence and quantity exception does not apply.",
  },
  "DEMO-REF-SME-TRADE": {
    zh: "行業在示範須轉介名單上。",
    en: "The trade is on the demo referral list.",
  },
  "DEMO-REF-PL-WORD": {
    zh: "有手稿延伸，措辭尚未覆核。",
    en: "There is a manuscript extension, and the wording is not reviewed.",
  },
  "DEMO-REF-PL-CONT": {
    zh: "索償發生制的連續性未夠，續保要人看。",
    en: "Claims-made continuity is not sufficient. The renewal needs a person.",
  },
  "DEMO-REF-BASIS": {
    zh: "電郵沒有說保額是全數還是份額。",
    en: "The email does not say whether the limit is 100% or a share.",
  },
};

export interface BriefLine {
  caseId: string;
  lob: Lob;
  overall: Overall | null;
  attention: { zh: string; en: string }[];
  missing: { zh: string; en: string }[];
}

export interface Brief {
  zh: string;
  en: string;
  lines: BriefLine[];
  refer: number;
  review: number;
  clear: number;
}

export function worstOverall(records: CaseRecord[]): Overall | null {
  const found = new Set(records.map((record) => record.revisions.at(-1)?.overall).filter((item) => item !== undefined));
  if (found.has("REFERRAL_REQUIRED")) return "REFERRAL_REQUIRED";
  if (found.has("NEEDS_REVIEW")) return "NEEDS_REVIEW";
  if (found.has("NO_TRIGGER_IDENTIFIED")) return "NO_TRIGGER_IDENTIFIED";
  return null;
}

export function buildBrief(account: AccountFile, records: CaseRecord[]): Brief {
  const byId = new Map(records.map((record) => [record.id, record]));
  const lines = account.lineIds.map((id) => byId.get(id)).filter((record): record is CaseRecord => Boolean(record)).map(briefLine);
  const refer = lines.filter((line) => line.overall === "REFERRAL_REQUIRED").length;
  const review = lines.filter((line) => line.overall === "NEEDS_REVIEW").length;
  const clear = lines.filter((line) => line.overall === "NO_TRIGGER_IDENTIFIED").length;
  const names = lines.map((line) => LOB_PAIR[line.lob]);
  const intent = INTENT_PAIR[account.intent];
  const broker = account.broker || "未寫明";
  if (lines.length === 0) {
    const mentioned = account.mentioned.map((lob) => LOB_PAIR[lob]);
    const extraZh = mentioned.length
      ? `電郵提到${joinZh(mentioned.map((item) => item.zh))}，但沒有按業務線分段，所以數字未自動歸類。`
      : "電郵沒有寫明業務線。";
    const extraEn = mentioned.length
      ? `The email mentions ${joinEn(mentioned.map((item) => item.en))}, but not as separate sections, so the figures were not assigned.`
      : "The email does not name a line of business.";
    return {
      refer,
      review,
      clear,
      lines,
      zh: `${account.name}。${intent.zh}。經紀：${broker}。${extraZh}未做核保檢查。這不是承保決定。`,
      en: `${account.name}. ${intent.en}. Broker: ${broker}. ${extraEn} No underwriting check was run. This is not a decision to bind or decline.`,
    };
  }
  return {
    refer,
    review,
    clear,
    lines,
    zh: `${account.name}。${intent.zh}。經紀：${broker}。這個帳戶有 ${lines.length} 條業務線：${joinZh(names.map((item) => item.zh))}。${refer} 條要轉介，${review} 條要覆核，${clear} 條在這套示範規則內未見觸發。沒有寫明的項目不當成沒有問題。這不是承保、拒絕或出單的決定。`,
    en: `${account.name}. ${intent.en}. Broker: ${broker}. This account has ${lines.length} line${lines.length === 1 ? "" : "s"}: ${joinEn(names.map((item) => item.en))}. ${refer} to refer, ${review} to review, ${clear} with no trigger inside this demo ruleset. A blank is not treated as a clean risk. This is not a decision to bind, decline or issue.`,
  };
}

export function briefText(brief: Brief): string {
  const blocks = [briefBlock("zh", brief), briefBlock("en", brief)];
  return blocks.join("\n\n");
}

function briefBlock(lang: "zh" | "en", brief: Brief): string {
  const title = lang === "zh" ? "帳戶風險摘要" : "Account risk summary";
  const lineTitle = lang === "zh" ? "業務線" : "Lines";
  const watchTitle = lang === "zh" ? "要留意的轉介" : "Referral checks";
  const gapTitle = lang === "zh" ? "未寫明" : "Not stated";
  const none = lang === "zh" ? "這條線沒有需要轉介的項目。" : "Nothing on this line needs a referral.";
  const noGap = lang === "zh" ? "這條線的示範欄位都有讀到。" : "The demo fields on this line were all read.";
  const parts = [title, lang === "zh" ? brief.zh : brief.en, "", lineTitle];
  for (const line of brief.lines) {
    const name = LOB_PAIR[line.lob][lang];
    const status = line.overall ? OVERALL_PAIR[line.overall][lang] : lang === "zh" ? "未檢查" : "Not checked";
    parts.push(`- ${name} — ${status}`);
  }
  parts.push("", watchTitle);
  const watched = brief.lines.flatMap((line) => line.attention.map((item) => `- ${LOB_PAIR[line.lob][lang]}${lang === "zh" ? "：" : ": "}${item[lang]}`));
  parts.push(...(watched.length ? watched : [none]));
  parts.push("", gapTitle);
  const gaps = brief.lines.flatMap((line) => line.missing.map((item) => `- ${LOB_PAIR[line.lob][lang]}${lang === "zh" ? "：" : ": "}${item[lang]}`));
  parts.push(...(gaps.length ? gaps : [noGap]));
  return parts.join("\n");
}

function briefLine(record: CaseRecord): BriefLine {
  const latest = record.revisions.at(-1);
  return {
    caseId: record.id,
    lob: record.lob,
    overall: latest?.overall ?? null,
    attention: attentionCopy(latest?.findings ?? []),
    missing: record.facts
      .filter((fact) => fact.verificationStatus === "missing" && fact.field !== "transactionType")
      .map((fact) => FIELD_PAIR[fact.field] ?? { zh: fact.label, en: fact.label }),
  };
}

function attentionCopy(findings: Finding[]): { zh: string; en: string }[] {
  const rows: { zh: string; en: string }[] = [];
  const seenConflict = new Set<string>();
  for (const finding of findings) {
    if (finding.outcome === "NOT_TRIGGERED" || finding.outcome === "NOT_APPLICABLE") continue;
    if (finding.outcome === "UNKNOWN" && !finding.mandatory) continue;
    if (finding.outcome === "CONFLICT") {
      const key = finding.decisionKey ?? finding.ruleId;
      if (seenConflict.has(key)) continue;
      seenConflict.add(key);
      rows.push({
        zh: "同一保額有兩份示範文件，指向不同的人。沒有規定哪一份優先，要同事決定。",
        en: "Two demo documents name different people for the same limit. Nothing says which one wins. A colleague decides.",
      });
      continue;
    }
    if (finding.outcome === "UNKNOWN") {
      rows.push({
        zh: "這項必查未寫齊，不能當成通過。",
        en: "This required check is incomplete. It is not a pass.",
      });
      continue;
    }
    rows.push(RULE_PAIR[finding.ruleId] ?? {
      zh: "示範規則要求同事再看這項。",
      en: "A demo rule asks a colleague to look at this.",
    });
  }
  return rows;
}

function joinZh(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]}及${items[1]}`;
  return `${items.slice(0, -1).join("、")}及${items.at(-1)}`;
}

function joinEn(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

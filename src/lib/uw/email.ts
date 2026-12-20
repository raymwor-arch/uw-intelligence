import type { AccountChannel, FactValue, IntakeIntent, Lob, TransactionType } from "./types.ts";

export interface LineExtract {
  lob: Lob;
  values: Record<string, FactValue | undefined>;
}

export interface ReadEmail {
  accountName: string;
  broker: string;
  channel: AccountChannel;
  period: string;
  intent: IntakeIntent;
  transactionType: TransactionType;
  subject: string;
  lines: LineExtract[];
  mentioned: Lob[];
}

export interface SampleEmail {
  id: string;
  fileName: string;
  zh: string;
  en: string;
  text: string;
}

const LOB_ORDER: Lob[] = ["Property", "EC", "SME Package", "Professional Liability"];

export const SAMPLE_EMAILS: SampleEmail[] = [
  {
    id: "renewal-three-lines",
    fileName: "harbourlight-renewal.eml",
    zh: "續保電郵。一個帳戶，三條業務線。",
    en: "Renewal email. One account, three lines.",
    text: `From: alex.chan@pacific-cover.example
To: underwriting@desk.example
Subject: Renewal enquiry — Harbourlight Trading Ltd — property, EC and SME
Date: Thu, 18 Dec 2026 09:12:00 +0800

Dear team,

Please look at the renewal for Harbourlight Trading Ltd.
Broker: Pacific Cover (fictional)
Period of insurance: 1 Jan 2027 to 31 Dec 2027
This is a renewal of the existing programme.
Figures below are 100% of the insured exposure, not a share.

PROPERTY — dry-goods warehouse, Kwai Chung
Sum insured: HKD 62,000,000
Occupancy: warehouse
Construction: timber
Fire protection: none
Location: Kwai Chung, Hong Kong (fictional)

EMPLOYEES' COMPENSATION — staff canteen
Occupation: Catering
Annual wage roll: HKD 8,400,000
Employees: 42
Incurred loss ratio: 72%
Earned premium: HKD 1,200,000
Large-loss count: 1
Years on risk: 3
Documented rehabilitation plan: no
Gross underwriting limit: HKD 15,000,000

SME PACKAGE — Sham Shui Po shop
Trade: dry goods retail
Occupancy: mixed
Hazardous storage: yes
Hazardous quantity: 800 kg
Hazardous goods licensed: no
Gross underwriting limit: HKD 8,000,000
Location: Sham Shui Po, Hong Kong (fictional)

Please flag anything that needs a referral before terms.

Alex Chan
Pacific Cover`,
  },
  {
    id: "new-quote-pi",
    fileName: "lantern-questionnaire.eml",
    zh: "新報價問卷。一條業務線：專業責任。",
    en: "New-quote questionnaire. One line: professional liability.",
    text: `From: maya.lee@northwind.example
To: underwriting@desk.example
Subject: 新報價問卷 — 明燈顧問有限公司 — 專業責任
Date: Thu, 18 Dec 2026 11:40:00 +0800

這是新報價問卷，不是續保。
投保人：明燈顧問有限公司
經紀：北風保險顧問（虛構）
保期：2026年4月1日至2027年3月31日
風險基礎：全數風險，不是份額

專業責任 — 管理顧問
業務：管理顧問
專業：管理顧問
總保額：HKD 10,000,000
手稿延伸：有
措辭狀態：未覆核
索償基準：有
追溯日：未提供
過往連續性：未提供

Maya Lee
北風保險顧問`,
  },
  {
    id: "clean-property",
    fileName: "greenferry-new.eml",
    zh: "新報價。一條財產線，示範規則內未見觸發。",
    en: "New quote. One property line, no trigger in the demo rules.",
    text: `From: sam.ho@harbour-brokers.example
To: underwriting@desk.example
Subject: New quote — Greenferry Logistics Ltd — property
Date: Wed, 17 Dec 2026 15:05:00 +0800

Dear team,

Please quote Greenferry Logistics Ltd.
Broker: Harbour Brokers (fictional)
Period of insurance: 1 Apr 2026 to 31 Mar 2027
This is new business.
Figures below are 100% of the insured exposure, not a share.

PROPERTY — logistics warehouse, Tuen Mun
Sum insured: HKD 18,000,000
Occupancy: warehouse
Construction: concrete
Fire protection: sprinklered
Location: Tuen Mun, Hong Kong (fictional)

Sam Ho
Harbour Brokers`,
  },
  {
    id: "direct-cafe",
    fileName: "paper-lantern-direct.eml",
    zh: "直接客戶。一條僱員補償。這個示範已出 call。",
    en: "Direct client. One employees' compensation line. This sample is marked call issued.",
    text: `From: owner@paper-lantern.example
To: underwriting@desk.example
Subject: Direct enquiry — 紙燈籠咖啡有限公司 — employees compensation
Date: Tue, 16 Dec 2026 10:20:00 +0800

這是直接投保，沒有經紀。
投保人：紙燈籠咖啡有限公司
保期：2026年7月1日至2027年6月30日
風險基礎：全數風險，不是份額

僱員補償 — 咖啡店
職業：Catering
年薪酬：HKD 2,000,000
僱員人數：8
賠付率：40%
滿期保費：HKD 200,000
大額賠案次數：0
承保年數：1
復康計劃：沒有
總保額：HKD 10,000,000

紙燈籠咖啡`,
  },
];

export function readableEmail(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 40 || trimmed.length > 100_000) return false;
  const printable = trimmed.replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]/g, "");
  return printable.length / trimmed.length > 0.9;
}

export function readEmail(raw: string): ReadEmail {
  const text = raw.replace(/\r\n/g, "\n").replace(/\u0000/g, "");
  const { subject, from, body } = splitMessage(text);
  const transactionType = transactionOf(text);
  const intent = intentOf(text, transactionType);
  const mentioned = mentionedLobs(body);
  const slices = sections(body);
  const shared = {
    insuredName: accountName(subject, body),
    exposureBasis: exposureOf(text),
    transactionType,
  };
  const lines = slices.map((slice) => ({
    lob: slice.lob,
    values: valuesFor(slice.lob, slice.text, text, shared, slices.length === 1),
  }));
  return {
    accountName: shared.insuredName,
    broker: brokerOf(from, body),
    channel: channelOf(body),
    period: periodOf(body),
    intent,
    transactionType,
    subject,
    lines,
    mentioned,
  };
}

function splitMessage(text: string): { subject: string; from: string; body: string } {
  const chunks = text.split(/\n\n/);
  const header = /^(from|to|subject|date):/im.test(chunks[0] ?? "") ? chunks[0] : "";
  const body = header ? chunks.slice(1).join("\n\n") : text;
  const subject = header.match(/^subject:\s*(.+)$/im)?.[1]?.trim() ?? "";
  const from = header.match(/^from:\s*(.+)$/im)?.[1]?.trim() ?? "";
  return { subject, from, body };
}

function transactionOf(text: string): TransactionType {
  if (/(?<!不是)(?<!not a )續保|(?<!not a )renewal/i.test(text)) return "renewal";
  return "new";
}

function intentOf(text: string, transactionType: TransactionType): IntakeIntent {
  if (/questionnaire|問卷/i.test(text)) return "questionnaire";
  if (transactionType === "renewal") return "renewal";
  return "new-quote";
}

function mentionedLobs(body: string): Lob[] {
  const found = new Set<Lob>();
  if (/property|財產險|財產|火險/i.test(body)) found.add("Property");
  if (/employees'?\s+compensation|僱員補償|勞工保險|勞保|\bEC\b/i.test(body)) found.add("EC");
  if (/\bSME\b|中小企/i.test(body)) found.add("SME Package");
  if (/professional\s+(liability|indemnity)|專業責任|專業彌償/i.test(body)) found.add("Professional Liability");
  return LOB_ORDER.filter((lob) => found.has(lob));
}

function headingLob(line: string): Lob | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.length > 90) return null;
  if (/^(property|財產險|財產|火險)\b/i.test(trimmed)) return "Property";
  if (/^(employees'?\s+compensation|僱員補償|勞工保險|勞保)\b/i.test(trimmed)) return "EC";
  if (/^ec\b/i.test(trimmed)) return "EC";
  if (/^(sme(\s+package)?|中小企套餐|中小企)\b/i.test(trimmed)) return "SME Package";
  if (/^(professional\s+(liability|indemnity)|專業責任|專業彌償)\b/i.test(trimmed)) return "Professional Liability";
  return null;
}

function sections(body: string): { lob: Lob; text: string }[] {
  const lines = body.split("\n");
  const hits: { lob: Lob; index: number }[] = [];
  lines.forEach((line, index) => {
    const lob = headingLob(line);
    if (lob) hits.push({ lob, index });
  });
  if (hits.length > 0) {
    return hits.map((hit, index) => ({
      lob: hit.lob,
      text: lines.slice(hit.index, hits[index + 1]?.index ?? lines.length).join("\n"),
    }));
  }
  const mentioned = mentionedLobs(body);
  if (mentioned.length === 1) return [{ lob: mentioned[0], text: body }];
  return [];
}

function accountName(subject: string, body: string): string {
  const labeled = afterLabel(body, /^(insured|assured|proposer|account|company|投保人|公司名稱|客戶名稱)/i);
  if (labeled) return cleanName(labeled);
  const fromSubject = subject
    .split(/\s*[—–-]\s*/)
    .map((part) => part.trim())
    .find((part) => /ltd|limited|company|公司|有限/i.test(part));
  return fromSubject ? cleanName(fromSubject) : "未命名帳戶";
}

function cleanName(value: string): string {
  return value.split(/[,(（]/)[0]?.trim() || value.trim();
}

function channelOf(body: string): AccountChannel {
  if (/直接投保|直接客戶|direct client|direct business|no broker|沒有經紀/i.test(body)) return "direct";
  if (/broker|經紀/i.test(body)) return "producer";
  return "unknown";
}

function periodOf(body: string): string {
  return afterLabel(body, /^(period of insurance|policy period|insurance period|保期|保險期)/i)?.trim() ?? "";
}

function brokerOf(from: string, body: string): string {
  const labeled = afterLabel(body, /^(broker|經紀行|經紀)/i);
  if (labeled) return labeled.trim();
  const name = from.replace(/<[^>]+>/g, "").replace(/["']/g, "").trim();
  return name || "未寫明";
}

function exposureOf(text: string): FactValue | undefined {
  if (/unclear|不確定|basis unknown/i.test(text)) return "unclear";
  if (/(100\s*%|insured exposure|全數風險|全保)/i.test(text) && /not a share|不是份額|不是.{0,4}份額/i.test(text)) {
    return "insured-exposure";
  }
  if (/(100\s*%|insured exposure|全數風險|全保)/i.test(text)) return "insured-exposure";
  if (/\bshare\b|份額/i.test(text)) return "axa-share";
  return undefined;
}

function valuesFor(
  lob: Lob,
  section: string,
  full: string,
  shared: { insuredName: string; exposureBasis: FactValue | undefined; transactionType: TransactionType },
  onlyLine: boolean,
): Record<string, FactValue | undefined> {
  const limitSource = afterLabel(section, /^(sum insured|gross underwriting limit|underwriting limit|總保額|保額)/i)
    ?? (onlyLine ? afterLabel(full, /^(sum insured|gross underwriting limit|underwriting limit|總保額|保額)/i) : null);
  const business = afterLabel(section, /^(business description|business|業務)/i) ?? headingNote(section.split("\n")[0] ?? "");
  const values: Record<string, FactValue | undefined> = {
    insuredName: shared.insuredName,
    businessDescription: business ?? undefined,
    transactionType: shared.transactionType,
    exposureBasis: shared.exposureBasis,
    grossUnderwritingLimitHKD: money(limitSource) ?? undefined,
    location: afterLabel(section, /^(location|地點|地址)/i) ?? undefined,
  };
  if (lob === "Property" || lob === "SME Package") {
    values.occupancy = enumFrom(afterLabel(section, /^(occupancy|佔用|用途)/i), OCCUPANCY) ?? undefined;
  }
  if (lob === "Property") {
    values.constructionClass = enumFrom(afterLabel(section, /^(construction(?: class)?|建築等級|建築)/i), CONSTRUCTION) ?? undefined;
    values.fireProtection = fireOf(afterLabel(section, /^(fire protection|消防|花灑)/i));
  }
  if (lob === "EC") {
    values.occupation = afterLabel(section, /^(occupation|職業|工種)/i) ?? undefined;
    values.annualWageRollHKD = money(afterLabel(section, /^(annual wage roll|wage roll|年薪酬|全年薪酬|薪酬總額)/i)) ?? undefined;
    values.employeeCount = count(afterLabel(section, /^(employees|employee count|僱員人數|員工人數)/i));
    values.lossRatioPercent = percent(afterLabel(section, /^(incurred loss ratio|loss ratio|賠付率)/i));
    values.earnedPremiumHKD = money(afterLabel(section, /^(earned premium|滿期保費)/i)) ?? undefined;
    values.largeLossCount = count(afterLabel(section, /^(large-loss count|large loss count|大額賠案次數|大額賠案)/i));
    values.yearsOnRisk = count(afterLabel(section, /^(years on risk|承保年數|承保年期)/i));
    values.documentedRehab = yesNo(afterLabel(section, /^(documented rehabilitation(?: plan)?|rehabilitation plan|復康計劃|復康)/i));
  }
  if (lob === "SME Package") {
    values.trade = afterLabel(section, /^(trade|行業)/i) ?? undefined;
    values.hazardousStorage = yesNo(afterLabel(section, /^(hazardous storage|危險品存儲|危險品貯存)/i));
    values.hazardousQuantityKg = count(afterLabel(section, /^(hazardous quantity|危險品數量)/i));
    values.hazardousLicensed = yesNo(afterLabel(section, /^(hazardous goods licensed|危險品牌照|是否持牌)/i));
  }
  if (lob === "Professional Liability") {
    values.profession = afterLabel(section, /^(profession|專業)/i) ?? business ?? undefined;
    values.manuscriptExtension = yesNo(afterLabel(section, /^(manuscript extension|手稿延伸|手稿批單)/i));
    values.wordingStatus = wordingOf(afterLabel(section, /^(wording status|措辭狀態|措辭)/i));
    values.claimsMade = yesNo(afterLabel(section, /^(claims-made|claims made|索償基準|索償發生制)/i));
    values.retroactiveDate = dateOf(afterLabel(section, /^(retroactive date|追溯日|追溯日期)/i));
    values.priorContinuity = continuityOf(afterLabel(section, /^(prior continuity|過往連續性|連續性)/i));
  }
  return values;
}

const OCCUPANCY: [RegExp, string][] = [
  [/warehouse|貨倉|倉庫/i, "warehouse"],
  [/logistic/i, "logistics"],
  [/industrial|工業|廠房/i, "industrial"],
  [/mixed|混合/i, "mixed"],
  [/retail|零售|店舖|店铺/i, "retail"],
  [/office|辦公室|写字楼|寫字樓/i, "office"],
];

const CONSTRUCTION: [RegExp, string][] = [
  [/combustible|夾芯|易燃板/i, "combustible-panel"],
  [/timber|木結構|木/i, "timber"],
  [/steel|鋼/i, "steel-protected"],
  [/concrete|混凝土|石屎/i, "concrete"],
];

function headingNote(line: string): string | null {
  const parts = line.split(/\s*[—–-]\s*/);
  if (parts.length < 2) return null;
  return parts.slice(1).join(" - ").trim() || null;
}

function afterLabel(body: string, label: RegExp): string | null {
  for (const line of body.split("\n")) {
    const trimmed = line.trim();
    const match = trimmed.match(label);
    if (!match || match.index !== 0) continue;
    const rest = trimmed.slice(match[0].length);
    if (rest && !/^[\s:：\-–—]/.test(rest)) continue;
    const value = rest.replace(/^[\s:：\-–—]+/, "").trim();
    if (value) return value;
  }
  return null;
}

function money(text: string | null): number | null {
  if (!text || unstated(text)) return null;
  const million = text.match(/(\d+(?:\.\d+)?)\s*(?:million|百萬)/i);
  if (million) return Math.round(parseFloat(million[1]) * 1_000_000);
  const digits = text.replace(/,/g, "").match(/(\d+(?:\.\d+)?)/);
  if (!digits) return null;
  return Math.round(parseFloat(digits[1]));
}

function count(text: string | null): number | undefined {
  if (!text || unstated(text)) return undefined;
  const digits = text.match(/(\d+)/);
  return digits ? Number(digits[1]) : undefined;
}

function percent(text: string | null): number | undefined {
  if (!text || unstated(text)) return undefined;
  const explicit = text.match(/(\d+(?:\.\d+)?)\s*%/);
  if (explicit) return Number(explicit[1]);
  const plain = text.match(/(\d+(?:\.\d+)?)/);
  if (!plain) return undefined;
  const value = Number(plain[1]);
  if (value > 0 && value <= 1) return undefined;
  return value;
}

function yesNo(text: string | null): "yes" | "no" | undefined {
  if (!text || unstated(text)) return undefined;
  if (/(^|[\s:：])(no|none|not|without|沒有|無|否)([\s,.]|$)/i.test(text)) return "no";
  if (/(^|[\s:：])(yes|有|是)([\s,.]|$)/i.test(text)) return "yes";
  return undefined;
}

function wordingOf(text: string | null): FactValue | undefined {
  if (!text || unstated(text)) return undefined;
  if (/ambiguous|未明確|含糊/i.test(text)) return "ambiguous";
  if (/not[\s-]?reviewed|未覆核|未審/i.test(text)) return "not-reviewed";
  if (/reviewed|已覆核|已審/i.test(text)) return "reviewed";
  return undefined;
}

function dateOf(text: string | null): string | undefined {
  if (!text || unstated(text)) return undefined;
  const iso = text.match(/\d{4}-\d{2}-\d{2}/);
  return iso ? iso[0] : undefined;
}

function continuityOf(text: string | null): FactValue | undefined {
  if (!text || unstated(text)) return undefined;
  if (/gap|中斷|斷層/i.test(text)) return "gap";
  if (/documented|已記錄|有連續/i.test(text)) return "documented";
  if (/none|無|沒有/i.test(text)) return "none";
  return undefined;
}

function fireOf(text: string | null): FactValue | undefined {
  if (!text || unstated(text)) return undefined;
  if (/none|no sprinkler|without|無花灑|沒有花灑|(^|[\s:：])(無|沒有)([\s,.]|$)/i.test(text)) return "none";
  if (/alarm only|只有警報/i.test(text)) return "alarm-only";
  if (/sprinkler|花灑|自動噴/i.test(text)) return "sprinklered";
  return undefined;
}

function enumFrom(text: string | null, pairs: [RegExp, string][]): string | undefined {
  if (!text || unstated(text)) return undefined;
  return pairs.find(([pattern]) => pattern.test(text))?.[1];
}

function unstated(text: string): boolean {
  return /not stated|not provided|未提供|未寫|沒有提供|n\/a|nil/i.test(text);
}

import { fieldsFor } from "./catalog.ts";
import { buildAssessment, factsWithChanges } from "./engine.ts";
import { readEmail, SAMPLE_EMAILS } from "./email.ts";
import type { AccountFile, CaseRecord, Fact, FactValue, Lob, TransactionType, Verification } from "./types.ts";

const STAMP = "2026-12-18T01:00:00.000Z";

function fact(
  caseId: string,
  field: string,
  value: FactValue,
  provenance: string,
  extras: Partial<Fact> = {},
): Fact {
  const def = fieldsFor("Property").concat(fieldsFor("EC"), fieldsFor("SME Package"), fieldsFor("Professional Liability")).find((item) => item.field === field);
  const missing = value === null || value === "";
  return {
    id: `${caseId}-${field}`,
    field,
    label: def?.label ?? field,
    value: missing ? null : value,
    type: def?.type ?? (typeof value === "number" ? "number" : "text"),
    unit: extras.unit ?? def?.unit,
    options: def?.options,
    provenance,
    confidence: "sample",
    verificationStatus: (missing ? "missing" : "verified") as Verification,
    assumption: false,
    history: [],
  };
}

function pack(id: string, _title: string, lob: Lob, _transactionType: TransactionType, values: Record<string, FactValue | undefined | null>, provenance: string): Fact[] {
  return fieldsFor(lob).map((def) => fact(id, def.field, values[def.field] === undefined ? null : values[def.field] as FactValue, values[def.field] == null ? "Not in the fictional submission pack" : provenance));
}

function finish(record: Omit<CaseRecord, "status" | "revisions">): CaseRecord {
  const assessment = buildAssessment(record.facts, {
    lob: record.lob,
    transactionType: record.transactionType,
    assessmentDate: record.assessmentDate,
    jurisdiction: record.jurisdiction,
  }, {
    asOf: record.assessmentDate,
    knowledgeComplete: true,
    unreadable: false,
    revision: 1,
    createdAt: STAMP,
    id: `${record.id}-A1`,
  });
  return { ...record, status: "assessed", revisions: [assessment] };
}

export function seedCases(): CaseRecord[] {
  const prop = finish({
    id: "DEMO-PROP-01",
    title: "Harbourlight Storage Ltd",
    lob: "Property",
    jurisdiction: "HK",
    transactionType: "new",
    assessmentDate: "2026-12-18",
    createdAt: STAMP,
    updatedAt: STAMP,
    facts: pack("DEMO-PROP-01", "", "Property", "new", {
      insuredName: "Harbourlight Storage Ltd",
      businessDescription: "Fictional dry-goods warehouse",
      transactionType: "new",
      grossUnderwritingLimitHKD: 62_000_000,
      exposureBasis: "insured-exposure",
      occupancy: "warehouse",
      location: "Kwai Chung, Hong Kong (fictional)",
    }, "DEMO submission pack · p.2"),
    uploads: [{ id: "up-prop", name: "harbourlight-slip.pdf", size: 184320, status: "not-parsed" }],
    timeline: [{ id: "tl-prop", at: STAMP, actor: "Demo sample", action: "Case opened", detail: "Synthetic warehouse pack with construction and fire protection left blank." }],
    scenarios: [],
    referrals: [],
    feedback: [],
    reviewNotes: [],
  });
  const ec = finish({
    id: "DEMO-EC-02",
    title: "Northpoint Catering Ltd",
    lob: "EC",
    jurisdiction: "HK",
    transactionType: "renewal",
    assessmentDate: "2026-12-18",
    createdAt: STAMP,
    updatedAt: STAMP,
    facts: pack("DEMO-EC-02", "", "EC", "renewal", {
      insuredName: "Northpoint Catering Ltd",
      businessDescription: "Fictional staff canteen contractor",
      transactionType: "renewal",
      grossUnderwritingLimitHKD: 15_000_000,
      exposureBasis: "insured-exposure",
      occupation: "Catering",
      annualWageRollHKD: 8_400_000,
      employeeCount: 42,
      lossRatioPercent: 65,
      earnedPremiumHKD: 1_200_000,
      yearsOnRisk: 4,
      documentedRehab: "no",
    }, "DEMO loss exhibit · p.1"),
    uploads: [],
    timeline: [{ id: "tl-ec", at: STAMP, actor: "Demo sample", action: "Case opened", detail: "Loss ratio sits on the exclusive 65 percent boundary. Large-loss count was left blank." }],
    scenarios: [],
    referrals: [],
    feedback: [],
    reviewNotes: [],
  });
  const smeFacts = pack("DEMO-SME-03", "", "SME Package", "new", {
    insuredName: "Golden Lane Provisions Ltd",
    businessDescription: "Fictional mixed retail and back-store",
    transactionType: "new",
    grossUnderwritingLimitHKD: 8_000_000,
    exposureBasis: "insured-exposure",
    occupancy: "mixed",
    trade: "dry goods retail",
    hazardousStorage: "no",
    location: "Sham Shui Po, Hong Kong (fictional)",
  }, "DEMO proposal form · p.1");
  const smeScenarioFacts = factsWithChanges(smeFacts, [
    { field: "hazardousStorage", value: "yes" },
    { field: "hazardousLicensed", value: "no" },
    { field: "hazardousQuantityKg", value: 800 },
  ]);
  return [
    prop,
    ec,
    finish({
      id: "DEMO-SME-03",
      title: "Golden Lane Provisions Ltd",
      lob: "SME Package",
      jurisdiction: "HK",
      transactionType: "new",
      assessmentDate: "2026-12-18",
      createdAt: STAMP,
      updatedAt: STAMP,
      facts: smeFacts,
      uploads: [],
      timeline: [{ id: "tl-sme", at: STAMP, actor: "Demo sample", action: "Case opened", detail: "Base facts have no hazardous storage. A hypothetical store-room scenario is attached and is not verified." }],
      scenarios: [{
        id: "SCN-SME-PAINT",
        label: "Hypothetical paint store room",
        changedFacts: [
          { field: "hazardousStorage", value: "yes" },
          { field: "hazardousLicensed", value: "no" },
          { field: "hazardousQuantityKg", value: 800 },
        ],
        assumptionFlags: ["Not a verified fact", "Non-binding"],
        result: buildAssessment(smeScenarioFacts, {
          lob: "SME Package",
          transactionType: "new",
          assessmentDate: "2026-12-18",
          jurisdiction: "HK",
        }, {
          asOf: "2026-12-18",
          knowledgeComplete: true,
          hypothetical: true,
          revision: 1,
          createdAt: STAMP,
          id: "SCN-SME-PAINT-A",
        }),
      }],
      referrals: [],
      feedback: [],
      reviewNotes: [],
    }),
    finish({
      id: "DEMO-PL-04",
      title: "Lantern Advisory Ltd",
      lob: "Professional Liability",
      jurisdiction: "HK",
      transactionType: "new",
      assessmentDate: "2026-12-18",
      createdAt: STAMP,
      updatedAt: STAMP,
      facts: pack("DEMO-PL-04", "", "Professional Liability", "new", {
        insuredName: "Lantern Advisory Ltd",
        businessDescription: "Fictional management consultant",
        transactionType: "new",
        grossUnderwritingLimitHKD: 12_000_000,
        exposureBasis: "insured-exposure",
        profession: "Management consultant",
        manuscriptExtension: "yes",
        wordingStatus: "ambiguous",
        claimsMade: "yes",
      }, "DEMO slip wording · clause 4"),
      uploads: [],
      timeline: [{ id: "tl-pl", at: STAMP, actor: "Demo sample", action: "Case opened", detail: "Manuscript extension is flagged ambiguous, so the wording check cannot clear." }],
      scenarios: [],
      referrals: [],
      feedback: [],
      reviewNotes: [],
    }),
    finish({
      id: "DEMO-CROSS-05",
      title: "Crosswind Logistics Ltd",
      lob: "Property",
      jurisdiction: "HK",
      transactionType: "new",
      assessmentDate: "2026-12-18",
      createdAt: STAMP,
      updatedAt: STAMP,
      facts: pack("DEMO-CROSS-05", "", "Property", "new", {
        insuredName: "Crosswind Logistics Ltd",
        businessDescription: "Fictional logistics warehouse",
        transactionType: "new",
        grossUnderwritingLimitHKD: 62_000_000,
        exposureBasis: "insured-exposure",
        occupancy: "warehouse",
        constructionClass: "concrete",
        fireProtection: "sprinklered",
        location: "Tuen Mun, Hong Kong (fictional)",
      }, "DEMO submission pack · p.1"),
      uploads: [],
      timeline: [{ id: "tl-cross", at: STAMP, actor: "Demo sample", action: "Case opened", detail: "Facts are complete. Two active demo documents name different desks for this limit." }],
      scenarios: [],
      referrals: [],
      feedback: [],
      reviewNotes: [],
    }),
  ];
}

export function caseFromExtract(input: {
  id: string;
  title: string;
  lob: Lob;
  transactionType: TransactionType;
  assessmentDate: string;
  jurisdiction: string;
  createdAt: string;
  values: Record<string, FactValue | undefined>;
  provenance: string;
  detail: string;
}): CaseRecord {
  const facts = pack(input.id, input.title, input.lob, input.transactionType, input.values, input.provenance);
  return finish({
    id: input.id,
    title: input.title,
    lob: input.lob,
    jurisdiction: input.jurisdiction,
    transactionType: input.transactionType,
    assessmentDate: input.assessmentDate,
    createdAt: input.createdAt,
    updatedAt: input.createdAt,
    facts,
    uploads: [{ id: `${input.id}-mail`, name: input.provenance, size: input.detail.length, status: "not-parsed" }],
    timeline: [{ id: `${input.id}-tl`, at: input.createdAt, actor: "Email intake", action: "Email read", detail: input.detail }],
    scenarios: [],
    referrals: [],
    feedback: [],
    reviewNotes: [],
  });
}

export function blankFacts(caseId: string, lob: Lob, transactionType: TransactionType): Fact[] {
  return fieldsFor(lob).map((def) => fact(caseId, def.field, def.field === "transactionType" ? transactionType : null, "Entered on the demo intake"));
}

const CALLED_SAMPLES = new Set(["direct-cafe"]);

export function samplePipeline(): { accounts: AccountFile[]; cases: CaseRecord[] } {
  const accounts: AccountFile[] = [];
  const cases: CaseRecord[] = [];
  SAMPLE_EMAILS.forEach((sample, index) => {
    const read = readEmail(sample.text);
    const createdAt = new Date(Date.UTC(2026, 11, 18 - index, 2, 0, 0)).toISOString();
    const accountId = `ACCT-DEMO-${sample.id}`;
    const lineCases = read.lines.map((line) => caseFromExtract({
      id: `${accountId}-${line.lob.replace(/\s+/g, "-")}`,
      title: read.accountName,
      lob: line.lob,
      transactionType: read.transactionType,
      assessmentDate: "2026-12-18",
      jurisdiction: "HK",
      createdAt,
      values: line.values,
      provenance: sample.fileName,
      detail: read.subject || sample.fileName,
    }));
    accounts.push({
      id: accountId,
      name: read.accountName,
      broker: read.broker,
      channel: read.channel,
      period: read.period,
      callIssued: CALLED_SAMPLES.has(sample.id),
      intent: read.intent,
      transactionType: read.transactionType,
      subject: read.subject,
      sourceName: sample.fileName,
      emailText: "",
      createdAt,
      lineIds: lineCases.map((record) => record.id),
      mentioned: read.mentioned,
    });
    cases.push(...lineCases);
  });
  return { accounts, cases };
}

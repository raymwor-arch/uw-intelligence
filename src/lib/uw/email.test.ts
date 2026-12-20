import assert from "node:assert/strict";
import { test } from "node:test";
import { caseFromExtract } from "./cases.ts";
import { readEmail, readableEmail, SAMPLE_EMAILS } from "./email.ts";

const STAMP = "2026-12-18T02:00:00.000Z";

test("renewal email becomes one account with three checked lines", () => {
  const sample = SAMPLE_EMAILS[0];
  const read = readEmail(sample.text);
  assert.equal(read.accountName, "Harbourlight Trading Ltd");
  assert.equal(read.intent, "renewal");
  assert.equal(read.transactionType, "renewal");
  assert.deepEqual(read.lines.map((line) => line.lob), ["Property", "EC", "SME Package"]);
  assert.equal(read.lines[0]?.values.grossUnderwritingLimitHKD, 62_000_000);
  assert.equal(read.lines[0]?.values.constructionClass, "timber");
  assert.equal(read.lines[0]?.values.fireProtection, "none");
  assert.equal(read.lines[0]?.values.exposureBasis, "insured-exposure");
  assert.equal(read.channel, "producer");
  assert.equal(read.period, "1 Jan 2027 to 31 Dec 2027");
  assert.equal(read.lines[1]?.values.lossRatioPercent, 72);
  assert.equal(read.lines[2]?.values.hazardousStorage, "yes");
  assert.equal(read.lines[2]?.values.hazardousLicensed, "no");

  const property = caseFromExtract({
    id: "T-P",
    title: read.accountName,
    lob: "Property",
    transactionType: read.transactionType,
    assessmentDate: "2026-12-18",
    jurisdiction: "HK",
    createdAt: STAMP,
    values: read.lines[0].values,
    provenance: "email",
    detail: "email",
  });
  const latest = property.revisions.at(-1);
  assert.equal(latest?.overall, "REFERRAL_REQUIRED");
  assert.ok(latest?.findings.some((finding) => finding.outcome === "CONFLICT"));
  assert.ok(latest?.findings.some((finding) => finding.ruleId === "DEMO-REF-PROP-SPRINKLER" && finding.outcome === "TRIGGERED"));
});

test("Chinese questionnaire stays a new quote and does not treat 續保 inside 不是續保 as renewal", () => {
  const read = readEmail(SAMPLE_EMAILS[1].text);
  assert.equal(read.accountName, "明燈顧問有限公司");
  assert.equal(read.intent, "questionnaire");
  assert.equal(read.transactionType, "new");
  assert.equal(read.lines.length, 1);
  assert.equal(read.lines[0]?.lob, "Professional Liability");
  assert.equal(read.lines[0]?.values.wordingStatus, "not-reviewed");
  assert.equal(read.lines[0]?.values.manuscriptExtension, "yes");
  assert.equal(read.lines[0]?.values.grossUnderwritingLimitHKD, 10_000_000);
  assert.equal(read.lines[0]?.values.profession, "管理顧問");
  assert.equal(read.lines[0]?.values.claimsMade, "yes");
  assert.equal(read.channel, "producer");
  assert.match(read.period, /2026年4月1日/);

  const record = caseFromExtract({
    id: "T-PL",
    title: read.accountName,
    lob: "Professional Liability",
    transactionType: read.transactionType,
    assessmentDate: "2026-12-18",
    jurisdiction: "HK",
    createdAt: STAMP,
    values: read.lines[0].values,
    provenance: "email",
    detail: "email",
  });
  assert.equal(record.revisions.at(-1)?.overall, "REFERRAL_REQUIRED");
});

test("two lines without headings are not guessed", () => {
  const read = readEmail("Please renew the property and the EC for Example Ltd. Sum insured HKD 1,000,000. Loss ratio 10%.");
  assert.equal(read.lines.length, 0);
  assert.ok(read.mentioned.includes("Property"));
  assert.ok(read.mentioned.includes("EC"));
});

test("binary noise is refused", () => {
  assert.equal(readableEmail("short"), false);
  assert.equal(readableEmail(`\u0001`.repeat(80)), false);
});

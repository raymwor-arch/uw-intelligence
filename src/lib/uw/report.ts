import { OUTCOME_LABEL, OVERALL_LABEL, formatValue, formatWhen } from "./format.ts";
import type { CaseRecord, ReferralDraft } from "./types.ts";

const DISCLAIMER =
  "FICTIONAL DEMO. This report is not AXA policy, not a client file, and not an underwriting approval, bind or decline. Thresholds and names are invented. Nothing in this file was transmitted.";

export function buildReport(record: CaseRecord): string {
  const latest = record.revisions[record.revisions.length - 1];
  const lines = [
    DISCLAIMER,
    "",
    `Case ${record.id}: ${record.title}`,
    `Line: ${record.lob} · ${record.jurisdiction} · ${record.transactionType}`,
    `Assessment date: ${record.assessmentDate} (Hong Kong)`,
    `Updated: ${formatWhen(record.updatedAt)}`,
    "",
    "Facts",
  ];
  for (const fact of record.facts) {
    lines.push(
      `- ${fact.label}: ${formatValue(fact.value, fact.unit)} [${fact.verificationStatus}] · ${fact.provenance}`,
    );
  }
  lines.push("", latest ? `Result: ${OVERALL_LABEL[latest.overall]}` : "Result: not assessed");
  if (latest) {
    lines.push(`Ruleset ${latest.rulesetVersion} · snapshot ${latest.snapshotHash}`);
    for (const blocker of latest.blockers) lines.push(`Blocker: ${blocker}`);
    lines.push("", "Findings");
    for (const finding of latest.findings) {
      lines.push(
        `- ${finding.ruleId} ${OUTCOME_LABEL[finding.outcome]} · ${finding.title} · sources ${finding.evidenceIds.join(", ") || "none"}`,
      );
      lines.push(`  ${finding.explanation}`);
    }
  }
  lines.push("", DISCLAIMER);
  return lines.join("\n");
}

export function simulatedReferral(input: {
  findingIds: string[];
  destination: string;
  rationale: string;
  at: string;
  sequence: number;
}): ReferralDraft {
  return {
    id: `DEMO-REF-DRAFT-${input.sequence}`,
    findingIds: input.findingIds,
    destination: input.destination,
    rationale: input.rationale,
    status: "simulated-submitted",
    simulatedSubmissionId: `DEMO-SIM-${String(input.sequence).padStart(4, "0")}`,
    transmitted: false,
    createdAt: input.at,
  };
}

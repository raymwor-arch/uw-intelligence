export const DEMO_RULESET = "DEMO-RS-2026.12.18";
export const DEMO_AS_OF = "2026-12-18";
export const DEMO_PROVIDER = "DEMO-MOCK-1";

export type Role = "underwriter" | "technical" | "knowledge" | "admin" | "readonly";
export type Lob = "Property" | "EC" | "SME Package" | "Professional Liability" | "General";
export type TransactionType = "new" | "renewal" | "endorsement";
export type Outcome = "TRIGGERED" | "NOT_TRIGGERED" | "UNKNOWN" | "NOT_APPLICABLE" | "CONFLICT";
export type Overall = "REFERRAL_REQUIRED" | "NEEDS_REVIEW" | "NO_TRIGGER_IDENTIFIED";
export type Verification = "verified" | "unverified" | "missing" | "rejected";
export type FactValue = string | number | null;

export interface FactEdit { at: string; by: string; from: FactValue; to: FactValue; }
export interface Fact {
  id: string; field: string; label: string; value: FactValue;
  type: "text" | "number" | "enum" | "date";
  unit?: string; options?: string[]; provenance: string;
  confidence: "sample" | "manual" | "assumption";
  verificationStatus: Verification; assumption: boolean; note?: string; history: FactEdit[];
}
export interface SubCondition { label: string; outcome: Outcome; detail: string; }
export interface ConflictRef { ruleId: string; destination: string; sourcePassageIds: string[]; }
export interface Finding {
  id: string; ruleId: string; title: string; decisionKey?: string; outcome: Outcome;
  severity: "critical" | "high" | "medium" | "info"; mandatory: boolean; explanation: string;
  factsUsed: string[]; evidenceIds: string[]; unknowns: string[]; subconditions: SubCondition[];
  referralDestination?: string; conflictWith?: ConflictRef[];
}
export interface Assessment {
  id: string; revision: number; rulesetVersion: string; provider: string; hypothetical: boolean;
  overall: Overall; blockers: string[]; findings: Finding[];
  inputSnapshot: { field: string; value: FactValue; verificationStatus: Verification }[];
  snapshotHash: string; createdAt: string;
}
export interface Scenario {
  id: string; label: string; changedFacts: { field: string; value: FactValue }[];
  assumptionFlags: string[]; result?: Assessment;
}
export interface ReferralDraft {
  id: string; findingIds: string[]; destination: string; rationale: string;
  status: "draft" | "reviewed" | "simulated-submitted"; reviewedBy?: string;
  simulatedSubmissionId?: string; transmitted: false; createdAt: string;
}
export interface FeedbackItem {
  id: string; findingId: string; ruleId: string; vote: "correct" | "incorrect" | "unclear";
  reason: string; at: string; by: string;
}
export interface ReviewNote { id: string; ruleId?: string; text: string; at: string; by: string; }
export interface TimelineEvent { id: string; at: string; actor: string; action: string; detail: string; }
export interface UploadItem { id: string; name: string; size: number; status: "not-parsed" | "unreadable"; }
export type IntakeIntent = "new-quote" | "renewal" | "questionnaire";
export type AccountChannel = "producer" | "direct" | "unknown";
export interface AccountFile {
  id: string; name: string; broker: string; channel: AccountChannel; period: string; callIssued: boolean;
  intent: IntakeIntent; transactionType: TransactionType; subject: string; sourceName: string;
  emailText: string; createdAt: string; lineIds: string[]; mentioned: Lob[];
}
export interface CaseRecord {
  id: string; title: string; lob: Lob; jurisdiction: string; transactionType: TransactionType;
  assessmentDate: string; status: "draft" | "assessed"; createdAt: string; updatedAt: string;
  facts: Fact[]; uploads: UploadItem[]; revisions: Assessment[]; timeline: TimelineEvent[];
  scenarios: Scenario[]; referrals: ReferralDraft[]; feedback: FeedbackItem[]; reviewNotes: ReviewNote[];
}
export type DocStatus = "active" | "superseded" | "draft" | "missing";
export interface SourceDocument {
  id: string; title: string; sourceSystem: "synthetic-library"; lobTags: Lob[]; jurisdictionTags: string[];
  documentCategory: string; authorityCategory: string; approvalStatus: DocStatus; version: string;
  effectiveFrom: string; effectiveTo?: string; supersedes: string[]; owner: string; restricted: boolean;
  checksum: string; summary: string;
}
export interface SourcePassage {
  id: string; documentId: string; section: string; page: number; locator: string; text: string;
  keywords: string[]; claims: string[];
}
export interface ExternalNote {
  id: string; title: string; publisher: string; locator: string; retrieved: string; keywords: string[]; claim: string;
}
export interface Citation {
  id: string; documentId: string; version: string; locator: string; title: string; historical: boolean;
}
export interface AnswerClaim { claim: string; citationIds: string[]; status?: "verified" | "inferred" | "unknown"; }
export interface ChatAnswer {
  processNote: string; answer: string; axaRequirements: AnswerClaim[]; analysis: AnswerClaim[];
  referralStatus: "needs_review"; missingInformation: string[]; assumptions: { text: string; verified: false }[];
  nextSteps: string[]; externalContext: AnswerClaim[]; historical: AnswerClaim[]; citations: Citation[];
  error?: string; howAssessed: string;
}
export interface ChatMessage {
  id: string; role: "user" | "assistant" | "orientation"; text: string; answer?: ChatAnswer; at: string;
}
export type Condition =
  | { op: "GT" | "GTE" | "LT" | "LTE"; field: string; value: number; unit?: string }
  | { op: "EQ"; field: string; value: string | number; unknownValues?: (string | number)[] }
  | { op: "IN"; field: string; value: (string | number)[]; unknownValues?: (string | number)[] }
  | { op: "PRESENT" | "NOT_ZERO"; field: string }
  | { op: "AND" | "OR"; args: Condition[] }
  | { op: "NOT"; arg: Condition }
  | { op: "REQUIRE"; require: Condition; then: Condition }
  | { op: "CONTINUITY" };
export interface Rule {
  id: string; demoOnly: true; rulesetVersion: string; title: string; lob: Lob | "Any"; decisionKey?: string;
  applicability: { lobs: (Lob | "Any")[]; transactionTypes?: TransactionType[]; occupancies?: string[] };
  condition: Condition; exception?: Condition; severity: "critical" | "high" | "medium";
  referralDestination: string; sourcePassageIds: string[];
  approvalStatus: "synthetic-active" | "superseded" | "draft"; mandatory: boolean;
  effectiveFrom: string; effectiveTo?: string; notes?: string;
}
export interface FieldDef {
  field: string; label: string; type: Fact["type"]; unit?: string; options?: string[];
  lobs: (Lob | "Any")[]; prompt: string;
}

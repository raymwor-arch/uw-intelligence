import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { can } from "./access.ts";
import { answerQuestion } from "./chat.ts";
import { blankFacts, caseFromExtract, samplePipeline, seedCases } from "./cases.ts";
import { buildAssessment } from "./engine.ts";
import { readableEmail, readEmail } from "./email.ts";
import { simulatedReferral } from "./report.ts";
import type {
  AccountFile,
  CaseRecord,
  ChatMessage,
  Fact,
  Lob,
  ReferralDraft,
  Role,
  Scenario,
  SourceDocument,
  TransactionType,
  UploadItem,
} from "./types.ts";
import { DEMO_AS_OF } from "./types.ts";

export interface Flags {
  externalContext: boolean;
  historicalSources: boolean;
  simulateOutage: boolean;
  knowledgeComplete: boolean;
}

export interface ChatContext {
  lob: Lob | "Any";
  asOf: string;
  businessType: string;
}

interface Persisted {
  role: Role;
  flags: Flags;
  cases: CaseRecord[];
  accounts: AccountFile[];
  selectedCaseId: string | null;
  extraSources: SourceDocument[];
  messages: ChatMessage[];
  chatContext: ChatContext;
  sharePointUrl: string;
  simSequence: number;
}

interface UwState extends Persisted {
  notice: string;
  setNotice: (notice: string) => void;
  setRole: (role: Role) => void;
  setFlag: (key: keyof Flags, value: boolean) => void;
  setChatContext: (patch: Partial<ChatContext>) => void;
  setSharePoint: (url: string) => void;
  selectCase: (id: string | null) => void;
  resetDemo: () => void;
  ingestEmail: (raw: string, sourceName: string) => string | null;
  createCase: (input: { title: string; lob: Lob; jurisdiction: string; transactionType: TransactionType; assessmentDate: string }) => string | null;
  deleteCase: (id: string) => void;
  deleteAccount: (id: string) => void;
  setCallIssued: (id: string, issued: boolean) => void;
  saveFacts: (caseId: string, facts: Fact[]) => void;
  addUpload: (caseId: string, file: { name: string; size: number }) => void;
  removeUpload: (caseId: string, uploadId: string) => void;
  markUnreadable: (caseId: string, uploadId: string) => void;
  runAssessment: (caseId: string) => void;
  saveScenario: (caseId: string, scenario: Scenario) => void;
  deleteScenario: (caseId: string, scenarioId: string) => void;
  saveReferral: (caseId: string, draft: ReferralDraft) => void;
  simulateReferral: (caseId: string, draftId: string) => void;
  addFeedback: (caseId: string, findingId: string, ruleId: string, vote: "correct" | "incorrect" | "unclear", reason: string) => void;
  addReviewNote: (caseId: string, text: string, ruleId?: string) => void;
  registerDraft: (doc: SourceDocument) => void;
  ask: (question: string) => void;
  clearChat: () => void;
}

const memory: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function hongKongToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Hong_Kong" }).format(new Date());
}

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function welcome(): ChatMessage {
  return {
    id: "welcome",
    role: "orientation",
    at: "2026-12-18T01:00:00.000Z",
    text: "This assistant searches the fictional DEMO library only. It does not call a live model, and it cannot approve, bind or decline a risk. Ask a question, or open a sample case and run the rules.",
  };
}

export function initialDesk(): Persisted {
  const pipeline = samplePipeline();
  return {
    role: "underwriter",
    flags: {
      externalContext: false,
      historicalSources: false,
      simulateOutage: false,
      knowledgeComplete: true,
    },
    cases: [...pipeline.cases, ...seedCases()],
    accounts: pipeline.accounts,
    selectedCaseId: null,
    extraSources: [],
    messages: [welcome()],
    chatContext: { lob: "Any", asOf: DEMO_AS_OF, businessType: "" },
    sharePointUrl: "",
    simSequence: 1,
  };
}

function touch(record: CaseRecord, actor: string, action: string, detail: string): CaseRecord {
  return {
    ...record,
    updatedAt: nowIso(),
    timeline: [...record.timeline, { id: uid("tl"), at: nowIso(), actor, action, detail }],
  };
}

export const useUw = create<UwState>()(
  persist(
    (set, get) => ({
      ...initialDesk(),
      notice: "",
      setNotice: (notice) => set({ notice }),
      setRole: (role) => set({ role, notice: `Demo role is now ${role}. Permissions on this screen changed. This is not a login.` }),
      setFlag: (key, value) => {
        if (!can(get().role, "settings")) {
          set({ notice: "Only the system administrator demo role can change feature flags." });
          return;
        }
        set({ flags: { ...get().flags, [key]: value }, notice: "" });
      },
      setChatContext: (patch) => set({ chatContext: { ...get().chatContext, ...patch } }),
      setSharePoint: (url) => set({ sharePointUrl: url, notice: "" }),
      selectCase: (id) => set({ selectedCaseId: id }),
      resetDemo: () => {
        if (!can(get().role, "reset-demo")) {
          set({ notice: "This demo role cannot reset the sample data." });
          return;
        }
        set({ ...initialDesk(), notice: "Sample cases and chat were restored in this browser. Nothing was sent anywhere." });
      },
      ingestEmail: (raw, sourceName) => {
        if (!readableEmail(raw)) return null;
        const read = readEmail(raw);
        const at = nowIso();
        const accountId = uid("ACCT");
        const provenance = sourceName.trim() || "Pasted email";
        const created = read.lines.map((line) => {
          const id = uid(accountId);
          return caseFromExtract({
            id,
            title: read.accountName,
            lob: line.lob,
            transactionType: read.transactionType,
            assessmentDate: hongKongToday(),
            jurisdiction: "HK",
            createdAt: at,
            values: line.values,
            provenance,
            detail: read.subject || provenance,
          });
        });
        const account: AccountFile = {
          id: accountId,
          name: read.accountName,
          broker: read.broker,
          channel: read.channel,
          period: read.period,
          callIssued: false,
          intent: read.intent,
          transactionType: read.transactionType,
          subject: read.subject,
          sourceName: provenance,
          emailText: raw.trim(),
          createdAt: at,
          lineIds: created.map((record) => record.id),
          mentioned: read.mentioned,
        };
        set({
          accounts: [account, ...(get().accounts ?? [])],
          cases: [...created, ...get().cases],
          selectedCaseId: created[0]?.id ?? get().selectedCaseId,
          notice: "",
        });
        return accountId;
      },
      createCase: (input) => {
        if (!can(get().role, "edit-facts")) {
          set({ notice: "This demo role cannot create a case." });
          return null;
        }
        const id = uid("DEMO-USER");
        const at = nowIso();
        const record: CaseRecord = {
          id,
          title: input.title.trim() || "Untitled fictional case",
          lob: input.lob,
          jurisdiction: input.jurisdiction || "HK",
          transactionType: input.transactionType,
          assessmentDate: input.assessmentDate,
          status: "draft",
          createdAt: at,
          updatedAt: at,
          facts: blankFacts(id, input.lob, input.transactionType),
          uploads: [],
          revisions: [],
          timeline: [{ id: uid("tl"), at, actor: get().role, action: "Case opened", detail: "Blank fictional case. No file was parsed." }],
          scenarios: [],
          referrals: [],
          feedback: [],
          reviewNotes: [],
        };
        set({ cases: [record, ...get().cases], selectedCaseId: id, notice: "" });
        return id;
      },
      deleteCase: (id) => {
        if (!can(get().role, "delete-case")) {
          set({ notice: "This demo role cannot delete a case." });
          return;
        }
        set({
          cases: get().cases.filter((item) => item.id !== id),
          selectedCaseId: get().selectedCaseId === id ? null : get().selectedCaseId,
          notice: "Demo case removed from this browser.",
        });
      },
      deleteAccount: (id) => {
        if (!can(get().role, "delete-case")) {
          set({ notice: "This demo role cannot delete an account." });
          return;
        }
        const account = (get().accounts ?? []).find((item) => item.id === id);
        const lineIds = new Set(account?.lineIds ?? []);
        set({
          accounts: (get().accounts ?? []).filter((item) => item.id !== id),
          cases: get().cases.filter((item) => !lineIds.has(item.id)),
          selectedCaseId: lineIds.has(get().selectedCaseId ?? "") ? null : get().selectedCaseId,
          notice: "",
        });
      },
      setCallIssued: (id, issued) => {
        set({
          accounts: (get().accounts ?? []).map((item) => item.id === id ? { ...item, callIssued: issued } : item),
        });
      },
      saveFacts: (caseId, facts) => {
        if (!can(get().role, "edit-facts")) {
          set({ notice: "This demo role cannot edit facts." });
          return;
        }
        const txn = facts.find((fact) => fact.field === "transactionType" && typeof fact.value === "string");
        const at = nowIso();
        set({
          cases: get().cases.map((record) => {
            if (record.id !== caseId) return record;
            const nextFacts = facts.map((next) => {
              const prev = record.facts.find((fact) => fact.field === next.field);
              if (!prev) return next;
              if (prev.value === next.value && prev.verificationStatus === next.verificationStatus) {
                return { ...next, history: prev.history };
              }
              return {
                ...next,
                history: [...prev.history, { at, by: get().role, from: prev.value, to: next.value }],
              };
            });
            const next = touch(
              { ...record, facts: nextFacts, transactionType: (txn?.value as TransactionType) || record.transactionType },
              get().role,
              "Facts saved",
              "Edits stay unverified until you mark them verified.",
            );
            return next;
          }),
          notice: "Facts saved in this browser. Unverified values will not clear a check.",
        });
      },
      addUpload: (caseId, file) => {
        if (!can(get().role, "edit-facts")) return;
        const upload: UploadItem = { id: uid("up"), name: file.name, size: file.size, status: "not-parsed" };
        set({
          cases: get().cases.map((record) => record.id === caseId ? touch({ ...record, uploads: [...record.uploads, upload] }, get().role, "File listed", `${file.name} was not read. Demo intake only.`) : record),
        });
      },
      removeUpload: (caseId, uploadId) => {
        if (!can(get().role, "edit-facts")) return;
        set({
          cases: get().cases.map((record) => record.id === caseId ? { ...record, uploads: record.uploads.filter((item) => item.id !== uploadId), updatedAt: nowIso() } : record),
        });
      },
      markUnreadable: (caseId, uploadId) => {
        if (!can(get().role, "edit-facts")) return;
        set({
          cases: get().cases.map((record) => record.id === caseId ? touch({ ...record, uploads: record.uploads.map((item) => item.id === uploadId ? { ...item, status: "unreadable" } : item) }, get().role, "File marked unreadable", "A clearance is suppressed while this flag stands.") : record),
          notice: "Unreadable file flagged. The assessment will not treat that as a clean risk.",
        });
      },
      runAssessment: (caseId) => {
        if (!can(get().role, "assess")) {
          set({ notice: "This demo role cannot run an assessment." });
          return;
        }
        const record = get().cases.find((item) => item.id === caseId);
        if (!record) return;
        const flags = get().flags;
        const revision = (record.revisions.at(-1)?.revision ?? 0) + 1;
        const assessment = buildAssessment(record.facts, record, {
          asOf: record.assessmentDate,
          knowledgeComplete: flags.knowledgeComplete,
          unreadable: record.uploads.some((item) => item.status === "unreadable"),
          revision,
          createdAt: nowIso(),
          id: uid("A"),
        });
        set({
          cases: get().cases.map((item) => item.id === caseId ? touch({ ...item, status: "assessed", revisions: [...item.revisions, assessment] }, get().role, `Assessment r${revision}`, `${assessment.overall} · ${assessment.snapshotHash}`) : item),
          notice: "Assessment stored as a new revision. Earlier revisions are still on the timeline.",
        });
      },
      saveScenario: (caseId, scenario) => {
        if (!can(get().role, "scenario")) {
          set({ notice: "This demo role cannot edit scenarios." });
          return;
        }
        set({
          cases: get().cases.map((record) => {
            if (record.id !== caseId) return record;
            const exists = record.scenarios.some((item) => item.id === scenario.id);
            const scenarios = exists ? record.scenarios.map((item) => item.id === scenario.id ? scenario : item) : [...record.scenarios, scenario];
            return touch({ ...record, scenarios }, get().role, exists ? "Scenario updated" : "Scenario added", `${scenario.label} is non-binding.`);
          }),
        });
      },
      deleteScenario: (caseId, scenarioId) => {
        if (!can(get().role, "scenario")) return;
        set({
          cases: get().cases.map((record) => record.id === caseId ? { ...record, scenarios: record.scenarios.filter((item) => item.id !== scenarioId), updatedAt: nowIso() } : record),
        });
      },
      saveReferral: (caseId, draft) => {
        if (!can(get().role, "refer")) {
          set({ notice: "This demo role cannot edit a referral draft." });
          return;
        }
        set({
          cases: get().cases.map((record) => {
            if (record.id !== caseId) return record;
            const exists = record.referrals.some((item) => item.id === draft.id);
            const referrals = exists ? record.referrals.map((item) => item.id === draft.id ? draft : item) : [...record.referrals, draft];
            return touch({ ...record, referrals }, get().role, "Referral draft saved", "Draft only. Nothing was transmitted.");
          }),
        });
      },
      simulateReferral: (caseId, draftId) => {
        if (!can(get().role, "refer")) return;
        const record = get().cases.find((item) => item.id === caseId);
        const current = record?.referrals.find((item) => item.id === draftId);
        if (!current || current.status === "draft") {
          set({ notice: "Mark the draft reviewed before the simulated submission. Nothing was sent." });
          return;
        }
        const sequence = get().simSequence;
        set({
          simSequence: sequence + 1,
          cases: get().cases.map((record) => {
            if (record.id !== caseId) return record;
            const current = record.referrals.find((item) => item.id === draftId);
            if (!current) return record;
            const next = simulatedReferral({
              findingIds: current.findingIds,
              destination: current.destination,
              rationale: current.rationale,
              at: nowIso(),
              sequence,
            });
            next.id = current.id;
            return touch({ ...record, referrals: record.referrals.map((item) => item.id === draftId ? { ...next, reviewedBy: current.reviewedBy ?? get().role } : item) }, get().role, "Simulated submission", `${next.simulatedSubmissionId} stayed in this browser. transmitted=false.`);
          }),
          notice: "Simulated submission stored locally. transmitted is false. No system outside this browser was contacted.",
        });
      },
      addFeedback: (caseId, findingId, ruleId, vote, reason) => {
        if (!can(get().role, "feedback")) {
          set({ notice: "This demo role cannot record feedback." });
          return;
        }
        set({
          cases: get().cases.map((record) => record.id === caseId ? touch({
            ...record,
            feedback: [...record.feedback, { id: uid("fb"), findingId, ruleId, vote, reason, at: nowIso(), by: get().role }],
          }, get().role, "Feedback recorded", `${vote} on ${ruleId}`) : record),
          notice: "Feedback stored on the demo case.",
        });
      },
      addReviewNote: (caseId, text, ruleId) => {
        if (!can(get().role, "review-note")) {
          set({ notice: "Only the technical reviewer demo role can record a precedence note. The note does not change the rule result." });
          return;
        }
        set({
          cases: get().cases.map((record) => record.id === caseId ? touch({
            ...record,
            reviewNotes: [...record.reviewNotes, { id: uid("note"), ruleId, text, at: nowIso(), by: get().role }],
          }, get().role, "Review note", "Human note only. The engine result was not overwritten.") : record),
          notice: "Review note saved. The conflict outcome is unchanged.",
        });
      },
      registerDraft: (doc) => {
        if (!can(get().role, "library-draft")) {
          set({ notice: "Only the knowledge administrator demo role can register a draft source." });
          return;
        }
        set({ extraSources: [...get().extraSources, { ...doc, approvalStatus: "draft" }], notice: "Draft saved locally. It is excluded from answers and from the rules engine." });
      },
      ask: (question) => {
        if (!can(get().role, "chat")) {
          set({ notice: "This demo role cannot use the assistant." });
          return;
        }
        const trimmed = question.trim();
        if (!trimmed) return;
        const ctx = get().chatContext;
        const history = get().messages.filter((msg) => msg.role === "user").slice(-2).map((msg) => msg.text);
        const answer = answerQuestion({
          question: trimmed,
          history,
          lob: ctx.lob,
          asOf: ctx.asOf,
          role: get().role,
          historical: get().flags.historicalSources,
          external: get().flags.externalContext,
          outage: get().flags.simulateOutage,
        });
        const at = nowIso();
        set({
          messages: [
            ...get().messages,
            { id: uid("q"), role: "user", text: trimmed, at },
            { id: uid("a"), role: "assistant", text: answer.error ?? answer.answer, answer, at },
          ],
        });
      },
      clearChat: () => set({ messages: [welcome()], notice: "Conversation cleared. Case facts were not changed." }),
    }),
    {
      name: "uw-intelligence-demo-v2",
      skipHydration: true,
      storage: createJSONStorage(() => (typeof window === "undefined" ? memory : window.localStorage)),
      partialize: (state) => ({
        role: state.role,
        flags: state.flags,
        cases: state.cases,
        accounts: state.accounts,
        selectedCaseId: state.selectedCaseId,
        extraSources: state.extraSources,
        messages: state.messages,
        chatContext: state.chatContext,
        sharePointUrl: state.sharePointUrl,
        simSequence: state.simSequence,
      }),
    },
  ),
);

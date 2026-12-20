import { activeRules } from "./rules.ts";
import {
  DEMO_PROVIDER,
  DEMO_RULESET,
  type Assessment,
  type Condition,
  type Fact,
  type FactValue,
  type Finding,
  type Lob,
  type Outcome,
  type Overall,
  type Rule,
  type SubCondition,
  type TransactionType,
  type Verification,
} from "./types.ts";

export interface EvalOptions {
  asOf: string;
  knowledgeComplete?: boolean;
  unreadable?: boolean;
  hypothetical?: boolean;
  jurisdiction?: string;
}

interface Tri {
  state: "true" | "false" | "unknown";
  unknowns: string[];
  subs: SubCondition[];
  detail: string;
}

const FALSE: Tri = { state: "false", unknowns: [], subs: [], detail: "Condition is false." };

function tri(state: Tri["state"], detail: string, unknowns: string[] = [], subs: SubCondition[] = []): Tri {
  return { state, detail, unknowns, subs };
}

export function snapshotHash(input: unknown): string {
  const s = JSON.stringify(input);
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16).padStart(8, "0")}`;
}

export function usableFact(fact: Fact | undefined, hypothetical: boolean): boolean {
  if (!fact) return false;
  if (fact.value === null || fact.value === "") return false;
  if (fact.verificationStatus === "missing" || fact.verificationStatus === "rejected") return false;
  if (!hypothetical && fact.verificationStatus !== "verified") return false;
  return true;
}

function readFact(facts: Fact[], field: string, hypothetical: boolean): Fact | undefined {
  return facts.find((f) => f.field === field && usableFact(f, hypothetical));
}

function scale(n: number, unit?: string): number {
  if (unit === "percent") return Math.round(n * 10);
  if (unit === "HKD" || unit === "kg" || unit === "count" || unit === "years") return Math.round(n);
  return Math.round(n * 1000);
}

function numeric(value: FactValue): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  return value;
}

export function evaluateCondition(cond: Condition, facts: Fact[], hypothetical = false): Tri {
  switch (cond.op) {
    case "AND":
    case "OR": {
      const parts = cond.args.map((arg) => evaluateCondition(arg, facts, hypothetical));
      const subs = parts.map((p, i) => ({
        label: `Branch ${i + 1} (${cond.op})`,
        outcome: triOutcome(p.state),
        detail: p.detail,
      }));
      if (cond.op === "AND") {
        if (parts.some((p) => p.state === "false")) {
          return tri("false", "AND is false because a required branch is false.", [], subs);
        }
        if (parts.some((p) => p.state === "unknown")) {
          return tri(
            "unknown",
            "AND is unknown because a required branch is unknown and none is false.",
            parts.flatMap((p) => p.unknowns),
            subs,
          );
        }
        return tri("true", "AND is true.", [], subs);
      }
      if (parts.some((p) => p.state === "true")) {
        return tri("true", "OR is true because a branch is true.", [], subs);
      }
      if (parts.some((p) => p.state === "unknown")) {
        return tri(
          "unknown",
          "OR is unknown because no branch is true and one is unknown.",
          parts.flatMap((p) => p.unknowns),
          subs,
        );
      }
      return tri("false", "OR is false.", [], subs);
    }
    case "NOT": {
      const inner = evaluateCondition(cond.arg, facts, hypothetical);
      if (inner.state === "unknown") {
        return tri("unknown", "NOT stays unknown.", inner.unknowns, [
          { label: "Negated branch", outcome: "UNKNOWN", detail: inner.detail },
        ]);
      }
      const state = inner.state === "true" ? "false" : "true";
      return tri(state, state === "true" ? "NOT is true." : "NOT is false.", [], [
        { label: "Negated branch", outcome: triOutcome(inner.state), detail: inner.detail },
      ]);
    }
    case "REQUIRE": {
      const gate = evaluateCondition(cond.require, facts, hypothetical);
      if (gate.state !== "true") {
        return tri(
          "unknown",
          "A required input is missing, zero or unusable, so this check cannot be cleared or confirmed.",
          gate.unknowns.length ? gate.unknowns : ["Required input is not verified."],
          [{ label: "Prerequisite", outcome: triOutcome(gate.state), detail: gate.detail }],
        );
      }
      const then = evaluateCondition(cond.then, facts, hypothetical);
      return {
        ...then,
        subs: [{ label: "Prerequisite", outcome: "NOT_TRIGGERED", detail: gate.detail }, ...then.subs],
      };
    }
    case "CONTINUITY":
      return evalContinuity(facts, hypothetical);
    case "PRESENT": {
      const fact = readFact(facts, cond.field, hypothetical);
      if (!fact) return tri("unknown", `${cond.field} is not verified.`, [cond.field]);
      return tri("true", `${cond.field} is present.`);
    }
    case "NOT_ZERO": {
      const fact = readFact(facts, cond.field, hypothetical);
      if (!fact) return tri("unknown", `${cond.field} is not verified.`, [cond.field]);
      const n = numeric(fact.value);
      if (n === null) return tri("unknown", `${cond.field} is not a number.`, [cond.field]);
      if (n === 0) return tri("false", `${cond.field} is zero.`);
      return tri("true", `${cond.field} is not zero.`);
    }
    case "EQ":
    case "IN":
    case "GT":
    case "GTE":
    case "LT":
    case "LTE":
      return compare(cond, facts, hypothetical);
    default:
      return tri("unknown", "Unsupported operator.");
  }
}

function triOutcome(state: Tri["state"]): Outcome {
  if (state === "true") return "TRIGGERED";
  if (state === "false") return "NOT_TRIGGERED";
  return "UNKNOWN";
}

function compare(cond: Extract<Condition, { op: "EQ" | "IN" | "GT" | "GTE" | "LT" | "LTE" }>, facts: Fact[], hypothetical: boolean): Tri {
  const fact = facts.find((f) => f.field === cond.field);
  if (!usableFact(fact, hypothetical)) {
    const why = !fact || fact.value === null || fact.verificationStatus === "missing"
      ? `${cond.field} is missing.`
      : `${cond.field} is ${fact.verificationStatus} and cannot be used as a verified fact.`;
    return tri("unknown", why, [cond.field]);
  }
  if (!fact) return tri("unknown", `${cond.field} is missing.`, [cond.field]);
  if (cond.op === "EQ" || cond.op === "IN") {
    const unknownValues = cond.unknownValues ?? [];
    if (unknownValues.some((v) => v === fact.value)) {
      return tri("unknown", `${cond.field} is '${String(fact.value)}', which is ambiguous rather than a clean match.`, [cond.field]);
    }
    const ok = cond.op === "EQ" ? fact.value === cond.value : cond.value.some((v) => v === fact.value);
    return ok
      ? tri("true", `${cond.field} matches ${formatExpected(cond)}.`)
      : tri("false", `${cond.field} is '${String(fact.value)}', which does not match ${formatExpected(cond)}.`);
  }
  if (cond.unit && fact.unit && fact.unit !== cond.unit) {
    return tri(
      "unknown",
      `Unit mismatch on ${cond.field}: got ${fact.unit}, rule expects ${cond.unit}. No conversion was applied.`,
      [cond.field],
    );
  }
  const n = numeric(fact.value);
  if (n === null) return tri("unknown", `${cond.field} is not a number.`, [cond.field]);
  const left = scale(n, cond.unit ?? fact.unit);
  const right = scale(cond.value, cond.unit ?? fact.unit);
  const passed =
    cond.op === "GT" ? left > right : cond.op === "GTE" ? left >= right : cond.op === "LT" ? left < right : left <= right;
  const word = cond.op === "GT" ? "strictly greater than" : cond.op === "GTE" ? "at least" : cond.op === "LT" ? "strictly less than" : "at most";
  return passed
    ? tri("true", `${cond.field} (${n}) is ${word} ${cond.value}.`)
    : tri("false", `${cond.field} (${n}) is not ${word} ${cond.value}. Equality does not satisfy a strict test.`);
}

function formatExpected(cond: Extract<Condition, { op: "EQ" | "IN" }>): string {
  return cond.op === "EQ" ? `'${String(cond.value)}'` : cond.value.map(String).join(", ");
}

function evalContinuity(facts: Fact[], hypothetical: boolean): Tri {
  const cm = readFact(facts, "claimsMade", hypothetical);
  const cont = readFact(facts, "priorContinuity", hypothetical);
  const retro = readFact(facts, "retroactiveDate", hypothetical);
  const subs: SubCondition[] = [
    {
      label: "Claims-made",
      outcome: !cm ? "UNKNOWN" : cm.value === "yes" || cm.value === "no" ? "NOT_TRIGGERED" : "UNKNOWN",
      detail: cm ? `claimsMade is ${String(cm.value)}.` : "claimsMade is missing.",
    },
    {
      label: "Prior continuity",
      outcome: !cont ? "UNKNOWN" : "NOT_TRIGGERED",
      detail: cont ? `priorContinuity is ${String(cont.value)}.` : "priorContinuity is missing.",
    },
    {
      label: "Retroactive date",
      outcome: !retro ? "UNKNOWN" : "NOT_TRIGGERED",
      detail: retro ? "retroactiveDate is on file." : "retroactiveDate is missing.",
    },
  ];
  if (!cm) return tri("unknown", "claimsMade is missing.", ["claimsMade"], subs);
  if (cm.value === "no") return tri("false", "Not claims-made, so this continuity referral is not triggered.", [], subs);
  if (cm.value !== "yes") return tri("unknown", "claimsMade is not a recognised value.", ["claimsMade"], subs);
  if (!cont || !retro) {
    return tri(
      "unknown",
      "Claims-made renewal is missing a grandfather condition. Missing continuity is not a clearance.",
      [!cont ? "priorContinuity" : "retroactiveDate"],
      subs,
    );
  }
  if (cont.value === "documented" && retro.value) {
    return tri("false", "Documented continuity and a retroactive date are both on file.", [], subs);
  }
  if (cont.value === "gap" || cont.value === "none") {
    return tri("true", `Prior continuity is '${String(cont.value)}', so the fictional continuity referral triggers.`, [], subs);
  }
  return tri("unknown", "Prior continuity is not a documented acceptance or a clean gap.", ["priorContinuity"], subs);
}

function occupancyState(rule: Rule, facts: Fact[], hypothetical: boolean): "ok" | "na" | "unknown" {
  const list = rule.applicability.occupancies;
  if (!list?.length) return "ok";
  const occ = readFact(facts, "occupancy", hypothetical);
  if (!occ) return "unknown";
  return list.includes(String(occ.value)) ? "ok" : "na";
}

function evaluateRule(rule: Rule, facts: Fact[], lob: Lob, transactionType: TransactionType, hypothetical: boolean): Finding {
  const base = {
    id: `F-${rule.id}`,
    ruleId: rule.id,
    title: rule.title,
    decisionKey: rule.decisionKey,
    severity: rule.severity,
    mandatory: rule.mandatory,
    factsUsed: [] as string[],
    evidenceIds: rule.sourcePassageIds,
    unknowns: [] as string[],
    subconditions: [] as SubCondition[],
    referralDestination: rule.referralDestination,
  };
  if (!rule.applicability.lobs.includes("Any") && !rule.applicability.lobs.includes(lob)) {
    return { ...base, outcome: "NOT_APPLICABLE", explanation: `Not applicable to ${lob}.` };
  }
  if (rule.applicability.transactionTypes && !rule.applicability.transactionTypes.includes(transactionType)) {
    return {
      ...base,
      outcome: "NOT_APPLICABLE",
      explanation: `Not applicable to a ${transactionType} transaction.`,
    };
  }
  const occ = occupancyState(rule, facts, hypothetical);
  if (occ === "na") {
    return { ...base, outcome: "NOT_APPLICABLE", explanation: "Occupancy is outside this rule." };
  }
  if (occ === "unknown") {
    return {
      ...base,
      outcome: "UNKNOWN",
      unknowns: ["occupancy"],
      explanation: "Occupancy is missing, so applicability is unknown. This is not a clearance.",
    };
  }
  const main = evaluateCondition(rule.condition, facts, hypothetical);
  if (main.state === "false") {
    return {
      ...base,
      outcome: "NOT_TRIGGERED",
      subconditions: main.subs,
      explanation: main.detail,
    };
  }
  if (main.state === "unknown") {
    return {
      ...base,
      outcome: "UNKNOWN",
      unknowns: main.unknowns,
      subconditions: main.subs,
      explanation: main.detail,
    };
  }
  if (rule.exception) {
    const ex = evaluateCondition(rule.exception, facts, hypothetical);
    if (ex.state === "true") {
      return {
        ...base,
        outcome: "NOT_TRIGGERED",
        subconditions: [
          { label: "Main condition", outcome: "TRIGGERED", detail: main.detail },
          { label: "Explicit exception", outcome: "NOT_TRIGGERED", detail: ex.detail },
        ],
        explanation: `The main condition is met, but an explicit exception also holds. ${ex.detail}`,
      };
    }
    if (ex.state === "unknown") {
      return {
        ...base,
        outcome: "UNKNOWN",
        unknowns: ex.unknowns,
        subconditions: [
          { label: "Main condition", outcome: "TRIGGERED", detail: main.detail },
          { label: "Explicit exception", outcome: "UNKNOWN", detail: ex.detail },
        ],
        explanation: "The main condition is met and the exception is not proved. This stays unknown.",
      };
    }
  }
  return {
    ...base,
    outcome: "TRIGGERED",
    subconditions: main.subs,
    explanation: `${main.detail} Referral destination on this rule: ${rule.referralDestination}.`,
  };
}

function applyConflicts(findings: Finding[]): Finding[] {
  const groups = new Map<string, Finding[]>();
  for (const finding of findings) {
    if (!finding.decisionKey || finding.outcome !== "TRIGGERED") continue;
    const list = groups.get(finding.decisionKey) ?? [];
    list.push(finding);
    groups.set(finding.decisionKey, list);
  }
  const flipped = new Map<string, Finding>();
  for (const group of groups.values()) {
    const dests = new Set(group.map((f) => f.referralDestination));
    if (dests.size < 2) continue;
    for (const finding of group) {
      flipped.set(finding.ruleId, {
        ...finding,
        outcome: "CONFLICT",
        conflictWith: group
          .filter((other) => other.ruleId !== finding.ruleId)
          .map((other) => ({
            ruleId: other.ruleId,
            destination: other.referralDestination ?? "Unstated",
            sourcePassageIds: other.evidenceIds,
          })),
        explanation:
          "Conflicting guidance: human review required. Both sources are active in this demo and no precedence is recorded. No desk was selected.",
      });
    }
  }
  return findings.map((f) => flipped.get(f.ruleId) ?? f);
}

export function overallStatus(findings: Finding[], blockers: string[]): Overall {
  const mandatory = findings.filter((f) => f.mandatory && f.outcome !== "NOT_APPLICABLE");
  if (mandatory.some((f) => f.outcome === "TRIGGERED")) return "REFERRAL_REQUIRED";
  if (mandatory.some((f) => f.outcome === "UNKNOWN" || f.outcome === "CONFLICT") || blockers.length) {
    return "NEEDS_REVIEW";
  }
  if (mandatory.every((f) => f.outcome === "NOT_TRIGGERED")) return "NO_TRIGGER_IDENTIFIED";
  return "NEEDS_REVIEW";
}

export function evaluateFacts(
  facts: Fact[],
  meta: { lob: Lob; transactionType: TransactionType; assessmentDate: string; jurisdiction?: string },
  options: EvalOptions,
): { findings: Finding[]; overall: Overall; blockers: string[] } {
  const rules = activeRules(options.asOf || meta.assessmentDate);
  let findings = rules.map((rule) => evaluateRule(rule, facts, meta.lob, meta.transactionType, Boolean(options.hypothetical)));
  findings = applyConflicts(findings);
  const blockers: string[] = [];
  if (options.knowledgeComplete === false) {
    blockers.push("Knowledge is marked incomplete. A clearance is suppressed until the library sync is whole.");
  }
  if (options.unreadable) {
    blockers.push("An uploaded file is flagged unreadable. Missing extracted text is not treated as absence of exposure.");
  }
  if (meta.jurisdiction && meta.jurisdiction !== "HK") {
    blockers.push("Jurisdiction is outside this Hong Kong demo library. Results are not a clearance.");
  }
  return { findings, blockers, overall: overallStatus(findings, blockers) };
}

export function buildAssessment(
  facts: Fact[],
  meta: { lob: Lob; transactionType: TransactionType; assessmentDate: string; jurisdiction?: string },
  options: EvalOptions & { revision: number; createdAt: string; id?: string },
): Assessment {
  const evaluated = evaluateFacts(facts, meta, options);
  const snapshot = facts.map((f) => ({
    field: f.field,
    value: f.value,
    verificationStatus: f.verificationStatus,
  }));
  return {
    id: options.id ?? `A-${options.revision}-${snapshotHash(snapshot).slice(-6)}`,
    revision: options.revision,
    rulesetVersion: DEMO_RULESET,
    provider: DEMO_PROVIDER,
    hypothetical: Boolean(options.hypothetical),
    overall: evaluated.overall,
    blockers: evaluated.blockers,
    findings: evaluated.findings,
    inputSnapshot: snapshot,
    snapshotHash: snapshotHash({ snapshot, ruleset: DEMO_RULESET, asOf: options.asOf, hypothetical: Boolean(options.hypothetical) }),
    createdAt: options.createdAt,
  };
}

export function factsWithChanges(
  facts: Fact[],
  changes: { field: string; value: FactValue }[],
): Fact[] {
  const next = facts.map((fact) => {
    const change = changes.find((item) => item.field === fact.field);
    if (!change) return fact;
    return {
      ...fact,
      value: change.value,
      verificationStatus: "unverified" as Verification,
      assumption: true,
      confidence: "assumption" as const,
    };
  });
  for (const change of changes) {
    if (!next.some((fact) => fact.field === change.field)) {
      next.push({
        id: `assume-${change.field}`,
        field: change.field,
        label: change.field,
        value: change.value,
        type: typeof change.value === "number" ? "number" : "text",
        provenance: "Hypothetical scenario",
        confidence: "assumption",
        verificationStatus: "unverified",
        assumption: true,
        history: [],
      });
    }
  }
  return next;
}

export function applyFactEdit(fact: Fact, value: FactValue, by: string, at: string): Fact {
  return {
    ...fact,
    history: [...fact.history, { at, by, from: fact.value, to: value }],
    value,
    verificationStatus: value === null || value === "" ? "missing" : "unverified",
    assumption: false,
    confidence: "manual",
  };
}

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { buildAssessment, factsWithChanges } from "@/lib/uw/engine";
import { OUTCOME_LABEL } from "@/lib/uw/format";
import { useUw } from "@/lib/uw/store";
import { can } from "@/lib/uw/access";
import { Bi } from "@/components/bi";
import { Button, EmptyState, SelectField, StatusBadge } from "@/components/ui";
import type { FactValue } from "@/lib/uw/types";

export const Route = createFileRoute("/scenarios")({ component: Scenarios });

function Scenarios() {
  const cases = useUw((s) => s.cases);
  const selectedId = useUw((s) => s.selectedCaseId);
  const [caseId, setCaseId] = useState(selectedId ?? cases[0]?.id ?? "");
  const record = cases.find((item) => item.id === caseId);
  const saveScenario = useUw((s) => s.saveScenario);
  const deleteScenario = useUw((s) => s.deleteScenario);
  const role = useUw((s) => s.role);
  const allowed = can(role, "scenario");
  const base = record?.revisions.at(-1);

  return (
    <div>
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">情景分析</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Scenario analysis</h1>}
      />
      <Bi
        zh={<p className="mb-5 text-sm text-muted">情景是假設。它不取代已核實的資料，也不是合規結果。最多三個。</p>}
        en={<p className="mb-5 text-sm text-muted">Scenarios are hypothetical. They do not replace verified facts and they are not a compliance result. Three is the limit.</p>}
      />
      {cases.length === 0 ? <EmptyState title="No case to vary" body="Create or restore a demo case first." /> : null}
      <SelectField label="Case" value={caseId} onChange={(event) => setCaseId(event.target.value)}>
        {cases.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </SelectField>
      {record && base ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead>
              <tr className="text-muted">
                <th className="px-2 py-2">Check</th>
                <th className="px-2 py-2">Base · verified</th>
                {record.scenarios.map((scenario) => <th key={scenario.id} className="px-2 py-2">{scenario.label} · non-binding</th>)}
              </tr>
            </thead>
            <tbody>
              {base.findings.filter((finding) => finding.outcome !== "NOT_APPLICABLE" || record.scenarios.some((scenario) => scenario.result?.findings.some((item) => item.ruleId === finding.ruleId && item.outcome !== "NOT_APPLICABLE"))).map((finding) => (
                <tr key={finding.ruleId} className="border-t border-line">
                  <th className="px-2 py-2 font-medium">{finding.title}</th>
                  <td className="px-2 py-2">{OUTCOME_LABEL[finding.outcome]}</td>
                  {record.scenarios.map((scenario) => {
                    const match = scenario.result?.findings.find((item) => item.ruleId === finding.ruleId);
                    return <td key={scenario.id} className="px-2 py-2">{match ? OUTCOME_LABEL[match.outcome] : "—"}</td>;
                  })}
                </tr>
              ))}
              <tr className="border-t border-line">
                <th className="px-2 py-2">Overall</th>
                <td className="px-2 py-2"><StatusBadge value={base.overall} /></td>
                {record.scenarios.map((scenario) => (
                  <td key={scenario.id} className="px-2 py-2">{scenario.result ? <StatusBadge value={scenario.result.overall} /> : "—"}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : null}
      {record ? (
        <div className="mt-4 grid gap-3">
          {record.scenarios.map((scenario) => (
            <ScenarioEditor key={scenario.id} caseId={record.id} scenarioId={scenario.id} disabled={!allowed} />
          ))}
          <Button
            type="button"
            variant="primary"
            disabled={!allowed || record.scenarios.length >= 3}
            onClick={() => {
              const id = `SCN-${Math.random().toString(36).slice(2, 7)}`;
              saveScenario(record.id, {
                id,
                label: `Variant ${record.scenarios.length + 1}`,
                changedFacts: [],
                assumptionFlags: ["Not a verified fact", "Non-binding"],
              });
            }}
          >
            Add variant
          </Button>
        </div>
      ) : null}
      {record ? <p className="mt-3 text-xs text-muted">{deleteHint(allowed)}</p> : null}
    </div>
  );
}

function deleteHint(allowed: boolean): string {
  return allowed ? "Deleting a variant does not change the case facts." : "This demo role cannot edit scenarios.";
}

function ScenarioEditor({ caseId, scenarioId, disabled }: { caseId: string; scenarioId: string; disabled: boolean }) {
  const record = useUw((s) => s.cases.find((item) => item.id === caseId));
  const scenario = record?.scenarios.find((item) => item.id === scenarioId);
  const saveScenario = useUw((s) => s.saveScenario);
  const deleteScenario = useUw((s) => s.deleteScenario);
  const [label, setLabel] = useState(scenario?.label ?? "");
  const [field, setField] = useState(record?.facts[0]?.field ?? "");
  const [value, setValue] = useState("");
  if (!record || !scenario) return null;
  const changes = scenario.changedFacts;
  return (
    <form
      className="grid gap-2 rounded-lg border border-line p-3"
      onSubmit={(event) => {
        event.preventDefault();
        const nextChanges = value === "" ? changes.filter((item) => item.field !== field) : [...changes.filter((item) => item.field !== field), { field, value: coerce(record, field, value) }];
        const merged = factsWithChanges(record.facts, nextChanges);
        const result = buildAssessment(merged, record, { asOf: record.assessmentDate, knowledgeComplete: true, hypothetical: true, revision: 1, createdAt: new Date().toISOString(), id: `${scenario.id}-R` });
        saveScenario(record.id, { ...scenario, label: label || scenario.label, changedFacts: nextChanges, result, assumptionFlags: ["Not a verified fact", "Non-binding"] });
      }}
    >
      <p className="text-xs tracking-widest text-amber uppercase">Non-binding hypothetical</p>
      <input aria-label="Variant name" value={label} onChange={(event) => setLabel(event.target.value)} disabled={disabled} className="min-h-11 rounded-md border border-line bg-bg px-3" />
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
        <select aria-label="Field to vary" value={field} onChange={(event) => setField(event.target.value)} disabled={disabled} className="min-h-11 rounded-md border border-line bg-bg px-2">
          {record.facts.map((fact) => <option key={fact.field} value={fact.field}>{fact.label}</option>)}
        </select>
        <input aria-label="Hypothetical value" value={value} onChange={(event) => setValue(event.target.value)} disabled={disabled} className="min-h-11 rounded-md border border-line bg-bg px-3" placeholder="Hypothetical value" />
        <Button type="submit" disabled={disabled}>Apply</Button>
      </div>
      <ul className="text-sm text-muted">
        {changes.map((change) => <li key={change.field}>{change.field}: {String(change.value)} (assumption)</li>)}
        {changes.length === 0 ? <li>No changes yet.</li> : null}
      </ul>
      <Button type="button" variant="ghost" disabled={disabled} onClick={() => deleteScenario(record.id, scenario.id)}>Delete variant</Button>
    </form>
  );
}

function coerce(record: NonNullable<ReturnType<typeof useUw.getState>["cases"][number]>, field: string, value: string): FactValue {
  const fact = record.facts.find((item) => item.field === field);
  if (fact?.type === "number") return Number(value);
  return value;
}

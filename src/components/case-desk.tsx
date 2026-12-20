import { useEffect, useMemo, useState } from "react";
import { can } from "@/lib/uw/access";
import { FOLLOW_UPS } from "@/lib/uw/catalog";
import { OVERALL_NOTE, OVERALL_NOTE_ZH, formatWhen } from "@/lib/uw/format";
import { fieldZh, toZh } from "@/lib/uw/zh";
import { buildReport } from "@/lib/uw/report";
import { useUw } from "@/lib/uw/store";
import type { CaseRecord, Fact, FactValue, ReferralDraft } from "@/lib/uw/types";
import { Bi } from "./bi";
import { Findings } from "./findings";
import { Button, ConfirmDialog, StatusBadge } from "./ui";

type Tab = "facts" | "assessment" | "referral" | "activity";

const TAB_LABEL: Record<Tab, { zh: string; en: string }> = {
  facts: { zh: "資料", en: "Facts" },
  assessment: { zh: "評估", en: "Assessment" },
  referral: { zh: "轉介", en: "Referral" },
  activity: { zh: "紀錄", en: "Activity" },
};

const STATE_ZH: Record<string, string> = {
  verified: "已核實",
  unverified: "未核實",
  missing: "沒有寫明",
  rejected: "已拒絕",
};

export function CaseDesk({ record }: { record: CaseRecord }) {
  const role = useUw((s) => s.role);
  const saveFacts = useUw((s) => s.saveFacts);
  const addUpload = useUw((s) => s.addUpload);
  const removeUpload = useUw((s) => s.removeUpload);
  const markUnreadable = useUw((s) => s.markUnreadable);
  const runAssessment = useUw((s) => s.runAssessment);
  const saveReferral = useUw((s) => s.saveReferral);
  const simulateReferral = useUw((s) => s.simulateReferral);
  const [tab, setTab] = useState<Tab>(record.revisions.length ? "assessment" : "facts");
  const [facts, setFacts] = useState<Fact[]>(record.facts);
  const [dirty, setDirty] = useState(false);
  const [pendingTab, setPendingTab] = useState<Tab | null>(null);
  const [confirmSim, setConfirmSim] = useState(false);
  const latest = record.revisions.at(-1);
  const editable = can(role, "edit-facts");

  useEffect(() => {
    if (!dirty) setFacts(record.facts);
  }, [record.facts, record.id, dirty]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function chooseTab(next: Tab) {
    if (dirty && next !== tab) {
      setPendingTab(next);
      return;
    }
    setTab(next);
  }

  function updateFact(field: string, value: FactValue) {
    setFacts((current) => current.map((fact) => fact.field === field ? {
      ...fact,
      value: value === "" ? null : value,
      verificationStatus: value === "" || value === null ? "missing" : "unverified",
      confidence: "manual",
      assumption: false,
      history: fact.history,
    } : fact));
    setDirty(true);
  }

  function setStatus(field: string, verificationStatus: Fact["verificationStatus"]) {
    setFacts((current) => current.map((fact) => fact.field === field ? { ...fact, verificationStatus } : fact));
    setDirty(true);
  }

  const followUps = useMemo(() => {
    const fields = new Set(latest?.findings.flatMap((finding) => finding.unknowns) ?? []);
    return [...fields].map((field) => FOLLOW_UPS[field] ?? `Confirm ${field}.`);
  }, [latest]);

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs tracking-widest text-copper uppercase">{record.id} · 虛構 fictional</p>
          <h1 className="font-serif text-3xl sm:text-4xl">{record.title}</h1>
          <Bi
            zh={<p className="mt-1 text-sm text-muted">{record.lob} · {record.transactionType} · 評估日 {record.assessmentDate}（香港）</p>}
            en={<p className="mt-1 text-sm text-muted">{record.lob} · {record.transactionType} · assessment date {record.assessmentDate} (Hong Kong)</p>}
          />
        </div>
        {latest ? <StatusBadge value={latest.overall} /> : <span className="text-sm text-muted">未評估 · Not assessed</span>}
      </header>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Case sections">
        {(["facts", "assessment", "referral", "activity"] as Tab[]).map((item) => (
          <button key={item} type="button" role="tab" aria-selected={tab === item} onClick={() => chooseTab(item)} className={`min-h-11 rounded-md px-3 text-left text-sm ${tab === item ? "bg-copper text-ink" : "bg-raised text-muted"}`}>
            <span className="block">{TAB_LABEL[item].zh}</span>
            <span className="block text-xs opacity-80">{TAB_LABEL[item].en}</span>
          </button>
        ))}
      </div>
      {tab === "facts" ? (
        <div className="grid gap-4">
          <section className="rounded-lg border border-line bg-surface p-4">
            <h2 className="font-serif text-2xl">示範收件 · Demo intake</h2>
            <Bi
              zh={<p className="mt-1 text-sm text-muted">這裡只列出檔名。內容沒有讀取，也沒有分析。要預填的虛構資料，請用樣本個案。</p>}
              en={<p className="mt-1 text-sm text-muted">Files are listed only. Their contents are not read and are not analysed. Choose a sample case if you want pre-filled fictional facts.</p>}
            />
            <label className="mt-3 flex min-h-11 cursor-pointer items-center justify-center rounded-md border border-dashed border-line px-3 text-sm">
              加入 PDF、DOCX、XLSX 或 TXT · Add a file
              <input
                type="file"
                accept=".pdf,.docx,.xlsx,.txt,application/pdf"
                multiple
                className="sr-only"
                disabled={!editable}
                onChange={(event) => {
                  const list = event.target.files;
                  if (!list) return;
                  for (const file of list) addUpload(record.id, { name: file.name, size: file.size });
                  event.target.value = "";
                }}
              />
            </label>
            <ul className="mt-3 grid gap-2">
              {record.uploads.map((file) => (
                <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-bg px-3 py-2 text-sm">
                  <span>{file.name} · {Math.ceil(file.size / 1024)} KB · {file.status === "unreadable" ? "讀不到 · Unreadable" : "未讀取 · Not parsed"}</span>
                  <span className="flex gap-2">
                    <Button type="button" variant="quiet" disabled={!editable} onClick={() => markUnreadable(record.id, file.id)}>標成讀不到 · Mark unreadable</Button>
                    <Button type="button" variant="ghost" disabled={!editable} onClick={() => removeUpload(record.id, file.id)}>移除 · Remove</Button>
                  </span>
                </li>
              ))}
              {record.uploads.length === 0 ? <li className="text-sm text-muted">未有檔案。 · No files listed.</li> : null}
            </ul>
          </section>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead className="bg-raised text-muted">
                <tr>
                  <th className="px-3 py-2 font-medium">欄位 · Field</th>
                  <th className="px-3 py-2 font-medium">數值 · Value</th>
                  <th className="px-3 py-2 font-medium">狀態 · State</th>
                  <th className="px-3 py-2 font-medium">來源 · Provenance</th>
                </tr>
              </thead>
              <tbody>
                {facts.map((fact) => (
                  <tr key={fact.id} id={`field-${fact.field}`} className="border-t border-line">
                    <th className="px-3 py-2 font-medium">
                      <span className="block">{fieldZh(fact.field, fact.label)}</span>
                      <span className="block text-xs font-normal text-muted">{fact.label}</span>
                    </th>
                    <td className="px-3 py-2">
                      {fact.options ? (
                        <select aria-label={fact.label} disabled={!editable} value={fact.value === null ? "" : String(fact.value)} onChange={(event) => updateFact(fact.field, event.target.value)} className="min-h-11 w-full rounded-md border border-line bg-bg px-2">
                          <option value="">沒有寫明 · Missing</option>
                          {fact.options.map((option) => <option key={option} value={option}>{option}</option>)}
                        </select>
                      ) : (
                        <input aria-label={fact.label} disabled={!editable} type={fact.type === "number" ? "number" : fact.type === "date" ? "date" : "text"} value={fact.value === null ? "" : String(fact.value)} onChange={(event) => updateFact(fact.field, fact.type === "number" ? (event.target.value === "" ? null : Number(event.target.value)) : event.target.value)} className="min-h-11 w-full rounded-md border border-line bg-bg px-2" />
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <span className="text-xs text-muted">{STATE_ZH[fact.verificationStatus] ?? fact.verificationStatus} · {fact.verificationStatus}{fact.assumption ? " · 假設 assumption" : ""}</span>
                        <Button type="button" variant="ghost" disabled={!editable || fact.value === null} onClick={() => setStatus(fact.field, "verified")}>核實 · Verify</Button>
                        <Button type="button" variant="ghost" disabled={!editable} onClick={() => setStatus(fact.field, "rejected")}>拒絕 · Reject</Button>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-muted">{fact.provenance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="primary" disabled={!editable || !dirty} onClick={() => { saveFacts(record.id, facts); setDirty(false); }}>儲存資料 · Save facts</Button>
            <Button type="button" variant="quiet" disabled={!dirty} onClick={() => { setFacts(record.facts); setDirty(false); }}>放棄修改 · Discard edits</Button>
            {dirty ? <p className="self-center text-sm text-amber">未儲存的修改未進入評估。 Unsaved edits are not in the assessment.</p> : null}
          </div>
        </div>
      ) : null}
      {tab === "assessment" ? (
        <div className="grid gap-4">
          <section className="rounded-lg border border-line bg-surface p-4">
            {latest ? (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge value={latest.overall} />
                  <p className="text-sm text-muted">第 {latest.revision} 版 · Revision {latest.revision} · {formatWhen(latest.createdAt)} · {latest.snapshotHash}</p>
                </div>
                <Bi
                  zh={<p className="mt-3 text-sm">{OVERALL_NOTE_ZH[latest.overall]}</p>}
                  en={<p className="mt-3 text-sm">{OVERALL_NOTE[latest.overall]}</p>}
                />
                {latest.blockers.map((blocker) => (
                  <Bi key={blocker} zh={<p className="mt-2 text-sm text-amber">{toZh(blocker)}</p>} en={<p className="mt-2 text-sm text-amber">{blocker}</p>} />
                ))}
              </>
            ) : (
              <Bi
                zh={<p className="text-sm text-muted">還沒有版本。資料看起來對，就重算這套確定性規則。</p>}
                en={<p className="text-sm text-muted">No revision yet. Run the deterministic rules when the facts look right.</p>}
              />
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" variant="primary" disabled={!can(role, "assess") || dirty} title={dirty ? "先儲存資料。 Save facts first." : undefined} onClick={() => runAssessment(record.id)}>重算 · Recalculate</Button>
              <Button type="button" variant="quiet" onClick={() => downloadReport(record)}>下載報告 · Download report</Button>
            </div>
          </section>
          {followUps.length ? (
            <section className="rounded-lg border border-line p-4">
              <h2 className="font-serif text-2xl">跟進 · Follow-up</h2>
              <ul className="mt-2 grid gap-2">
                {followUps.map((prompt) => (
                  <li key={prompt}>
                    <button type="button" className="min-h-11 text-left text-sm text-copper" onClick={() => chooseTab("facts")}>
                      <span className="block">{toZh(prompt)}</span>
                      <span className="block text-xs text-muted">{prompt}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {latest ? <Findings caseId={record.id} findings={latest.findings} /> : null}
        </div>
      ) : null}
      {tab === "referral" ? <ReferralPane record={record} onSave={saveReferral} onSimulate={() => setConfirmSim(true)} /> : null}
      {tab === "activity" ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <section>
            <h2 className="font-serif text-2xl">時間線 · Timeline</h2>
            <ol className="mt-2 grid gap-2">
              {[...record.timeline].reverse().map((event) => (
                <li key={event.id} className="rounded-md border border-line px-3 py-2 text-sm">
                  <p className="font-medium">{toZh(event.action)}</p>
                  <p className="text-muted">{toZh(event.detail)}</p>
                  <p className="text-xs text-faint">{event.action} · {event.detail}</p>
                  <p className="text-xs text-faint">{formatWhen(event.at)} · {event.actor}</p>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h2 className="font-serif text-2xl">版本 · Revisions</h2>
            <ol className="mt-2 grid gap-2">
              {[...record.revisions].reverse().map((revision) => (
                <li key={revision.id} className="rounded-md border border-line px-3 py-2 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span>r{revision.revision}</span>
                    <StatusBadge value={revision.overall} />
                  </div>
                  <p className="mt-1 text-muted">{revision.rulesetVersion} · {revision.snapshotHash}</p>
                  <p className="text-xs text-faint">{formatWhen(revision.createdAt)} · {revision.hypothetical ? "假設 · Hypothetical" : "已核實資料 · Verified facts"}</p>
                </li>
              ))}
              {record.revisions.length === 0 ? <li className="text-sm text-muted">未有版本。 · No revisions yet.</li> : null}
            </ol>
          </section>
        </div>
      ) : null}
      <ConfirmDialog
        open={pendingTab !== null}
        title="放棄未儲存的資料修改？"
        body="評估用的是上次儲存的資料。你可以留下並儲存，或離開這個分頁並失去修改。 The assessment uses the last saved facts. You can stay and save, or leave this tab and lose the edits."
        confirmLabel="放棄並繼續 · Discard and continue"
        danger
        onClose={() => setPendingTab(null)}
        onConfirm={() => {
          setFacts(record.facts);
          setDirty(false);
          if (pendingTab) setTab(pendingTab);
          setPendingTab(null);
        }}
      />
      <ConfirmDialog
        open={confirmSim}
        title="模擬一次轉介提交？"
        body="只會在這部瀏覽器寫一筆模擬紀錄。transmitted 維持 false。不會電郵、不會排隊、不會送到正式核保系統。 This writes a local mock record only. transmitted stays false. Nothing is emailed, queued or sent to a live underwriting system."
        confirmLabel="只在本地模擬 · Simulate locally"
        onClose={() => setConfirmSim(false)}
        onConfirm={() => {
          const draft = record.referrals.at(-1);
          if (draft) simulateReferral(record.id, draft.id);
          setConfirmSim(false);
        }}
      />
    </div>
  );
}

function ReferralPane({
  record,
  onSave,
  onSimulate,
}: {
  record: CaseRecord;
  onSave: (caseId: string, draft: ReferralDraft) => void;
  onSimulate: () => void;
}) {
  const role = useUw((s) => s.role);
  const latest = record.revisions.at(-1);
  const candidates = latest?.findings.filter((finding) => finding.outcome === "TRIGGERED" || finding.outcome === "CONFLICT") ?? [];
  const existing = record.referrals.at(-1);
  const [destination, setDestination] = useState(existing?.destination ?? (candidates[0]?.outcome === "CONFLICT" ? "Unresolved — human review" : candidates[0]?.referralDestination ?? "Unresolved — human review"));
  const [rationale, setRationale] = useState(existing?.rationale ?? defaultRationale(record, candidates[0]?.ruleId));
  const allowed = can(role, "refer");
  return (
    <section className="grid max-w-3xl gap-3">
      <h2 className="font-serif text-2xl">轉介草稿 · Referral draft</h2>
      <Bi
        zh={<p className="text-sm text-muted">這一版只能預備和模擬草稿，不能真正提交。衝突時，助手不會指定核保台。</p>}
        en={<p className="text-sm text-muted">Stage 1 can prepare and simulate a draft. It cannot submit one. A conflict does not get a desk assigned by the assistant.</p>}
      />
      {candidates.length === 0 ? <p className="text-sm text-muted">最新一版沒有已觸發或衝突的項目。 No triggered or conflicting finding on the latest revision.</p> : null}
      <ul className="grid gap-1 text-sm">
        {candidates.map((finding) => <li key={finding.id}>{finding.ruleId}: {finding.outcome === "CONFLICT" ? "衝突，去向未解決 · conflict, destination unresolved" : toZh(finding.referralDestination ?? "")}</li>)}
      </ul>
      <label className="grid gap-1 text-sm">
        <span>去向 · Destination</span>
        <input value={destination} onChange={(event) => setDestination(event.target.value)} disabled={!allowed} className="min-h-11 rounded-md border border-line bg-bg px-3" />
      </label>
      <label className="grid gap-1 text-sm">
        <span>理由 · Justification</span>
        <textarea value={rationale} onChange={(event) => setRationale(event.target.value)} disabled={!allowed} className="min-h-32 rounded-md border border-line bg-bg px-3 py-2" />
      </label>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="quiet" disabled={!allowed} onClick={() => onSave(record.id, {
          id: existing?.id ?? `draft-${record.id}`,
          findingIds: candidates.map((finding) => finding.id),
          destination,
          rationale,
          status: "draft",
          transmitted: false,
          createdAt: existing?.createdAt ?? new Date().toISOString(),
        })}>儲存草稿 · Save draft</Button>
        <Button type="button" variant="quiet" disabled={!allowed || !existing} onClick={() => existing && onSave(record.id, { ...existing, destination, rationale, status: "reviewed", reviewedBy: role })}>標成已覆核 · Mark reviewed</Button>
        <Button type="button" variant="primary" disabled={!allowed || existing?.status !== "reviewed"} onClick={onSimulate}>模擬提交 · Simulate submission</Button>
      </div>
      {record.referrals.map((draft) => (
        <p key={draft.id + draft.status} className="rounded-md bg-raised px-3 py-2 text-sm">
          {draft.status} · transmitted={String(draft.transmitted)}
          {draft.simulatedSubmissionId ? ` · ${draft.simulatedSubmissionId}` : ""}
        </p>
      ))}
    </section>
  );
}

function defaultRationale(record: CaseRecord, ruleId?: string): string {
  const latest = record.revisions.at(-1);
  return `Fictional case ${record.title} (${record.id}). ${ruleId ? `See ${ruleId}. ` : ""}Snapshot ${latest?.snapshotHash ?? "not assessed"}. This text is a draft for a person to edit. It is not a submitted referral.`;
}

function downloadReport(record: CaseRecord) {
  const blob = new Blob([buildReport(record)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${record.id}-assessment.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { can } from "@/lib/uw/access";
import { OUTCOME_LABEL, OUTCOME_ZH } from "@/lib/uw/format";
import { fieldZh, titleZh, toZh } from "@/lib/uw/zh";
import { passageById } from "@/lib/uw/sources";
import { useUw } from "@/lib/uw/store";
import type { Finding, Outcome } from "@/lib/uw/types";
import { Button, StatusBadge } from "./ui";
import { Bi } from "./bi";

const FILTERS: Array<Outcome | "all"> = ["all", "TRIGGERED", "CONFLICT", "UNKNOWN", "NOT_TRIGGERED", "NOT_APPLICABLE"];

const RANK: Record<Outcome, number> = {
  CONFLICT: 0,
  TRIGGERED: 1,
  UNKNOWN: 2,
  NOT_TRIGGERED: 3,
  NOT_APPLICABLE: 4,
};

export function Findings({ caseId, findings }: { caseId: string; findings: Finding[] }) {
  const ordered = [...findings].sort((a, b) => RANK[a.outcome] - RANK[b.outcome]);
  const [filter, setFilter] = useState<Outcome | "all">("all");
  const [openId, setOpenId] = useState<string | null>(ordered.find((finding) => finding.outcome === "CONFLICT" || finding.outcome === "TRIGGERED" || finding.outcome === "UNKNOWN")?.id ?? ordered[0]?.id ?? null);
  const role = useUw((s) => s.role);
  const addFeedback = useUw((s) => s.addFeedback);
  const addReviewNote = useUw((s) => s.addReviewNote);
  const notes = useUw((s) => s.cases.find((item) => item.id === caseId)?.reviewNotes ?? []);
  const visible = ordered.filter((finding) => filter === "all" || finding.outcome === filter);
  const open = ordered.find((finding) => finding.id === openId) ?? null;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Filter findings">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={filter === item}
              onClick={() => setFilter(item)}
              className={`min-h-11 rounded-md px-3 text-sm ${filter === item ? "bg-copper text-ink" : "bg-raised text-muted"}`}
            >
              {item === "all" ? "全部 · All" : `${OUTCOME_ZH[item]} · ${OUTCOME_LABEL[item]}`}
            </button>
          ))}
        </div>
        {visible.length === 0 ? <p className="text-sm text-muted">這個篩選沒有項目。 No findings in this filter.</p> : null}
        <ul className="grid gap-2">
          {visible.map((finding) => (
            <li key={finding.id}>
              <button
                type="button"
                onClick={() => setOpenId(finding.id)}
                className="flex w-full min-h-11 flex-wrap items-center justify-between gap-2 rounded-md border border-line bg-raised px-3 py-2 text-left"
              >
                <span>
                  <span className="block text-sm font-medium">{titleZh(finding.title)}</span>
                  <span className="block text-xs text-muted">{finding.title}</span>
                  <span className="text-xs text-muted">{finding.ruleId}</span>
                </span>
                <StatusBadge value={finding.outcome} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <aside className="rounded-lg border border-line bg-surface p-4" aria-live="polite">
        {open ? (
          <div className="grid gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge value={open.outcome} />
              <span className="text-xs text-muted">{open.severity}</span>
            </div>
            <h2 className="font-serif text-2xl">{titleZh(open.title)}</h2>
            <p className="text-xs text-muted">{open.title}</p>
            <Bi
              zh={<p className="text-sm">{toZh(open.explanation)}</p>}
              en={<p className="text-sm">{open.explanation}</p>}
            />
            {open.unknowns.length ? (
              <p className="text-sm text-amber">未寫明或不能用 · Missing or unusable: {open.unknowns.map((item) => fieldZh(item)).join("、")}</p>
            ) : null}
            {open.subconditions.length ? (
              <ul className="grid gap-1 text-sm">
                {open.subconditions.map((sub) => (
                  <li key={sub.label} className="rounded-md bg-bg px-2 py-1">
                    <span className="text-muted">{toZh(sub.label)} · {sub.label}: </span>
                    {OUTCOME_ZH[sub.outcome]} · {OUTCOME_LABEL[sub.outcome]}。 {toZh(sub.detail)}
                    <span className="mt-1 block text-xs text-muted">{sub.detail}</span>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="grid gap-1">
              <p className="text-xs tracking-widest text-muted uppercase">來源 · Sources</p>
              {open.evidenceIds.map((id) => {
                const passage = passageById(id);
                return passage ? (
                  <Link key={id} to="/library/$docId" params={{ docId: passage.documentId }} hash={id} className="text-sm text-copper">
                    {id} · {passage.locator}
                  </Link>
                ) : (
                  <p key={id} className="text-sm">{id}</p>
                );
              })}
            </div>
            {open.conflictWith?.length ? (
              <Bi
                zh={<p className="text-sm text-rose">同時有效：{open.conflictWith.map((item) => `${item.ruleId} → ${toZh(item.destination)}`).join("； ")}。系統沒有揀核保台。</p>}
                en={<p className="text-sm text-rose">Also active: {open.conflictWith.map((item) => `${item.ruleId} → ${item.destination}`).join("; ")}. No desk was chosen.</p>}
              />
            ) : null}
            {notes.filter((note) => !note.ruleId || note.ruleId === open.ruleId).map((note) => (
              <p key={note.id} className="rounded-md bg-bg px-2 py-2 text-sm">人的備註 · Human note: {note.text}</p>
            ))}
            <FeedbackForm
              disabled={!can(role, "feedback")}
              onSubmit={(vote, reason) => addFeedback(caseId, open.id, open.ruleId, vote, reason)}
            />
            {open.outcome === "CONFLICT" ? (
              <ReviewForm
                disabled={!can(role, "review-note")}
                onSubmit={(text) => addReviewNote(caseId, text, open.ruleId)}
              />
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted">選一項，先看規則、證據，以及仍然未知的地方。 Select a finding to see the rule, the evidence and what is still unknown.</p>
        )}
      </aside>
    </div>
  );
}

function FeedbackForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (vote: "correct" | "incorrect" | "unclear", reason: string) => void;
}) {
  const [vote, setVote] = useState<"correct" | "incorrect" | "unclear">("unclear");
  const [reason, setReason] = useState("");
  return (
    <form
      className="grid gap-2 border-t border-line pt-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (!reason.trim()) return;
        onSubmit(vote, reason.trim());
        setReason("");
      }}
    >
      <p className="text-xs tracking-widest text-muted uppercase">意見 · Feedback</p>
      <select value={vote} onChange={(event) => setVote(event.target.value as typeof vote)} className="min-h-11 rounded-md border border-line bg-bg px-2 text-sm" disabled={disabled} aria-label="Feedback vote">
        <option value="correct">正確 · Correct</option>
        <option value="incorrect">不正確 · Incorrect</option>
        <option value="unclear">不清楚 · Unclear</option>
      </select>
      <input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="原因 · Reason" aria-label="Feedback reason" disabled={disabled} className="min-h-11 rounded-md border border-line bg-bg px-2 text-sm" />
      <Button type="submit" disabled={disabled || !reason.trim()} title={disabled ? "這個示範角色不能記錄意見。 This demo role cannot record feedback." : undefined}>儲存意見 · Save feedback</Button>
    </form>
  );
}

function ReviewForm({ disabled, onSubmit }: { disabled: boolean; onSubmit: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      className="grid gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return;
        onSubmit(text.trim());
        setText("");
      }}
    >
      <p className="text-xs tracking-widest text-muted uppercase">先後次序備註 · Precedence note</p>
      <textarea value={text} onChange={(event) => setText(event.target.value)} aria-label="Review note" disabled={disabled} className="min-h-24 rounded-md border border-line bg-bg px-2 py-2 text-sm" placeholder="只是人的備註，不會揀贏的一方。 Human note only. This does not pick a winner." />
      <Button type="submit" variant="quiet" disabled={disabled || !text.trim()} title={disabled ? "只有技術覆核的示範角色可以寫這則備註。 Only the technical reviewer demo role can record this note." : undefined}>儲存覆核備註 · Save review note</Button>
    </form>
  );
}

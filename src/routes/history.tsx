import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { can } from "@/lib/uw/access";
import { LOB_PAIR, worstOverall } from "@/lib/uw/brief";
import { useUw } from "@/lib/uw/store";
import type { AccountFile, CaseRecord } from "@/lib/uw/types";
import { Bi } from "@/components/bi";
import { Button, ConfirmDialog, EmptyState } from "@/components/ui";

export const Route = createFileRoute("/history")({ component: HistoryPage });

type Stage = "refer" | "can-call" | "called" | "not-ready";

const STAGE = {
  refer: { zh: "要轉介", en: "Refer", className: "bg-terra-bg text-terra" },
  "can-call": { zh: "可以出 call", en: "Can call", className: "bg-sage-bg text-sage" },
  called: { zh: "已出 call", en: "Call issued", className: "bg-copper/15 text-copper" },
  "not-ready": { zh: "未可出 call", en: "Not ready to call", className: "bg-amber-bg text-amber" },
} as const;

function stageOf(account: AccountFile, lines: CaseRecord[]): Stage {
  if (account.callIssued) return "called";
  const overall = worstOverall(lines);
  if (overall === "REFERRAL_REQUIRED" || overall === "NEEDS_REVIEW") return "refer";
  if (overall === "NO_TRIGGER_IDENTIFIED") return "can-call";
  return "not-ready";
}

function HistoryPage() {
  const cases = useUw((s) => s.cases);
  const accounts = useUw((s) => s.accounts ?? []);
  const role = useUw((s) => s.role);
  const deleteAccount = useUw((s) => s.deleteAccount);
  const setCallIssued = useUw((s) => s.setCallIssued);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"updated" | "name">("updated");
  const [pending, setPending] = useState<string | null>(null);
  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return accounts
      .filter((account) => account.name.toLowerCase().includes(needle))
      .sort((a, b) => sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt));
  }, [accounts, query, sort]);

  return (
    <div className="grid gap-4">
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">紀錄</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">History</h1>}
      />
      <Bi
        zh={<p className="text-sm text-muted">這裡是同事正在處理的帳戶。搜尋帳戶名稱。每一行列出業務線、保期，以及來自經紀還是直接。</p>}
        en={<p className="text-sm text-muted">These are the accounts on the pipeline. Search by account name. Each row shows the lines, the period, and whether it came from a producer or direct.</p>}
      />
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">
          <span>搜尋帳戶名稱 · Search account name</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 rounded-md border border-line bg-bg px-3" />
        </label>
        <label className="grid gap-1 text-sm">
          <span>排序 · Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as "updated" | "name")} className="min-h-11 rounded-md border border-line bg-bg px-2">
            <option value="updated">最近收件 · Recently received</option>
            <option value="name">帳戶名稱 · Account name</option>
          </select>
        </label>
      </div>
      {accounts.length === 0 ? (
        <EmptyState title="未有帳戶" body="先在核保收件放入電郵。 No account yet. Start at intake." action={<Link to="/" className="text-copper">去收件 · Intake</Link>} />
      ) : null}
      {accounts.length > 0 && rows.length === 0 ? <EmptyState title="沒有這個帳戶名稱" body="No account name matches." /> : null}
      <ul className="grid gap-2">
        {rows.map((account) => {
          const lines = account.lineIds
            .map((id) => cases.find((item) => item.id === id))
            .filter((item): item is CaseRecord => Boolean(item));
          const stage = stageOf(account, lines);
          const mark = STAGE[stage];
          const lobs = [...new Set(lines.map((line) => line.lob))];
          const channel = account.channel ?? "unknown";
          const source = channel === "direct"
            ? { zh: "直接", en: "Direct" }
            : channel === "producer"
              ? { zh: `經紀 · ${account.broker || "未寫明"}`, en: `Producer · ${account.broker || "Not stated"}` }
              : { zh: "來源未寫明", en: "Source not stated" };
          return (
            <li key={account.id} className="grid gap-3 rounded-lg border border-line px-3 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <Link to="/accounts/$accountId" params={{ accountId: account.id }} className="font-medium">{account.name}</Link>
                <p className="mt-1 text-sm">
                  {lobs.length
                    ? lobs.map((lob) => `${LOB_PAIR[lob].zh} · ${LOB_PAIR[lob].en}`).join(" / ")
                    : "未有業務線 · No line"}
                </p>
                <p className="text-sm text-muted">保期 · Period: {account.period || "未寫明 · Not stated"}</p>
                <p className="text-sm text-muted">{source.zh} · {source.en}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 md:justify-end">
                <span className={`inline-flex min-h-11 flex-col justify-center rounded-md px-3 text-xs font-medium ${mark.className}`}>
                  <span>{mark.zh}</span>
                  <span className="font-normal">{mark.en}</span>
                </span>
                {stage === "called" && worstOverall(lines) === "REFERRAL_REQUIRED" ? (
                  <span className="text-xs text-terra">評估仍然要轉介 · Assessment still says refer</span>
                ) : null}
                <Button type="button" variant="quiet" onClick={() => setCallIssued(account.id, !account.callIssued)}>
                  {account.callIssued ? "收回 call · Undo call" : "標成已出 call · Mark call issued"}
                </Button>
                <Button type="button" variant="danger" disabled={!can(role, "delete-case")} onClick={() => setPending(account.id)}>刪除 · Delete</Button>
              </div>
            </li>
          );
        })}
      </ul>
      <ConfirmDialog
        open={pending !== null}
        title="刪除這個帳戶？"
        body="只會從這部瀏覽器的 pipeline 移除這個帳戶和它的業務線。樣本可以在設定還原。 This removes the account and its lines from this browser only."
        confirmLabel="刪除 · Delete"
        danger
        onClose={() => setPending(null)}
        onConfirm={() => {
          if (pending) deleteAccount(pending);
          setPending(null);
        }}
      />
    </div>
  );
}

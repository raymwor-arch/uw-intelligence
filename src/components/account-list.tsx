import { Link } from "@tanstack/react-router";
import { INTENT_PAIR, LOB_PAIR, worstOverall } from "@/lib/uw/brief";
import { formatWhen } from "@/lib/uw/format";
import type { AccountFile, CaseRecord } from "@/lib/uw/types";
import { OverallMark } from "@/components/bi";

export function AccountList({ accounts, cases }: { accounts: AccountFile[]; cases: CaseRecord[] }) {
  return (
    <ul className="grid gap-2">
      {accounts.map((account) => {
        const lines = account.lineIds.map((id) => cases.find((item) => item.id === id)).filter((item): item is CaseRecord => Boolean(item));
        const names = lines.map((line) => LOB_PAIR[line.lob]);
        return (
          <li key={account.id}>
            <Link to="/accounts/$accountId" params={{ accountId: account.id }} className="grid gap-2 rounded-lg border border-line bg-surface px-3 py-3 sm:flex sm:items-center sm:justify-between">
              <span className="min-w-0">
                <span className="block font-medium">{account.name}</span>
                <span className="block text-xs text-muted">
                  {INTENT_PAIR[account.intent].zh} · {INTENT_PAIR[account.intent].en}
                  {names.length ? ` · ${names.map((item) => item.zh).join("、")}` : ""}
                </span>
                <span className="block text-xs text-faint">{formatWhen(account.createdAt)}</span>
              </span>
              <OverallMark overall={worstOverall(lines)} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useUw } from "@/lib/uw/store";
import { AccountList } from "@/components/account-list";
import { Bi } from "@/components/bi";

export const Route = createFileRoute("/accounts/")({ component: AccountsPage });

function AccountsPage() {
  const accounts = useUw((s) => s.accounts ?? []);
  const cases = useUw((s) => s.cases);
  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">帳戶</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Accounts</h1>}
      />
      <Bi
        zh={<p className="text-sm text-muted">每一封電郵一個帳戶。打開就可看到風險摘要和轉介。</p>}
        en={<p className="text-sm text-muted">One account for each email. Open it for the risk summary and the referrals.</p>}
      />
      {accounts.length === 0 ? (
        <Bi
          zh={<p className="text-sm">未有帳戶。<Link to="/" className="text-copper">返回收件</Link></p>}
          en={<p className="text-sm">No accounts yet. <Link to="/" className="text-copper">Back to the inbox</Link></p>}
        />
      ) : (
        <AccountList accounts={accounts} cases={cases} />
      )}
    </div>
  );
}

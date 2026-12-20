import { createFileRoute, Link } from "@tanstack/react-router";
import { Bi } from "@/components/bi";

export const Route = createFileRoute("/referral")({ component: ReferralNote });

function ReferralNote() {
  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <Bi
        zh={<h1 className="font-serif text-3xl">轉介寫在風險摘要裡面</h1>}
        en={<h1 className="font-serif text-3xl">Referral sits inside the risk summary</h1>}
      />
      <Bi
        zh={<p className="text-sm">對完指引之後，風險摘要會寫明有沒有項目要轉上更高層。不另開一個轉介頁。系統不會自己批，也不會當空白是通過。</p>}
        en={<p className="text-sm">After the guideline check, the risk summary says whether anything must go to a higher level. There is no separate referral page. The system does not approve the risk, and a blank is not a pass.</p>}
      />
      <Link to="/history" className="inline-flex min-h-11 w-fit items-center rounded-md bg-copper px-4 text-sm font-medium text-ink">去紀錄 · Go to history</Link>
    </div>
  );
}

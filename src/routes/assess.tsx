import { createFileRoute, Link } from "@tanstack/react-router";
import { Bi } from "@/components/bi";

export const Route = createFileRoute("/assess")({ component: Assess });

function Assess() {
  return (
    <div className="mx-auto grid max-w-3xl gap-4">
      <Bi
        zh={<h1 className="font-serif text-3xl">評估不是從空白表格開始</h1>}
        en={<h1 className="font-serif text-3xl">Assessment does not start on a blank form</h1>}
      />
      <Bi
        zh={<p className="text-sm">先在核保收件放入客戶或經紀的風險資料或電郵。系統會用而家載入的指引核對，再在風險摘要列出各業務線的結果、要不要轉上更高層，以及尚未能建議的價錢和條款。</p>}
        en={<p className="text-sm">Put the client or broker risk profile, or the email, into Intake first. The system checks it against the guidelines now loaded, then the risk summary shows each line, whether it should go to a higher level, and that price and terms are not ready to recommend.</p>}
      />
      <Link to="/" className="inline-flex min-h-11 w-fit items-center rounded-md bg-copper px-4 text-sm font-medium text-ink">去核保收件 · Go to intake</Link>
    </div>
  );
}

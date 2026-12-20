import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { buildBrief, briefText, INTENT_PAIR, LOB_PAIR, OVERALL_PAIR } from "@/lib/uw/brief";
import { formatWhen } from "@/lib/uw/format";
import { useUw } from "@/lib/uw/store";
import type { CaseRecord } from "@/lib/uw/types";
import { Bi, OverallMark } from "@/components/bi";
import { Button } from "@/components/ui";

export const Route = createFileRoute("/accounts/$accountId")({ component: AccountPage });

function AccountPage() {
  const { accountId } = Route.useParams();
  const account = useUw((s) => (s.accounts ?? []).find((item) => item.id === accountId));
  const cases = useUw((s) => s.cases);
  const [copied, setCopied] = useState(false);
  if (!account) {
    return (
      <Bi
        zh={<p className="text-sm">這個帳戶不在這部瀏覽器。<Link to="/" className="text-copper">返回收件</Link></p>}
        en={<p className="text-sm">This account is not in this browser. <Link to="/" className="text-copper">Back to the inbox</Link></p>}
      />
    );
  }
  const records = account.lineIds
    .map((id) => cases.find((item) => item.id === id))
    .filter((item): item is CaseRecord => item !== undefined);
  const brief = buildBrief(account, records);
  const plain = briefText(brief);
  const intent = INTENT_PAIR[account.intent];
  return (
    <div className="mx-auto grid max-w-5xl gap-6">
      <header className="grid gap-3">
        <p className="text-xs text-muted">{intent.zh} · {intent.en} · {formatWhen(account.createdAt)}</p>
        <h1 className="font-serif text-3xl sm:text-4xl">{account.name}</h1>
        <p className="text-sm text-muted">{account.broker}{account.subject ? ` · ${account.subject}` : ""}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              void navigator.clipboard?.writeText(plain).then(() => setCopied(true)).catch(() => setCopied(false));
            }}
          >
            {copied ? "已複製 Copied" : "複製摘要 Copy summary"}
          </Button>
          <Link to="/" className="inline-flex min-h-11 items-center rounded-md border border-line bg-raised px-3 text-sm">
            再收一封 · Another email
          </Link>
          {records.map((record) => (
            <Link key={record.id} to="/cases/$caseId" params={{ caseId: record.id }} className="inline-flex min-h-11 items-center rounded-md border border-line px-3 text-sm">
              {LOB_PAIR[record.lob].zh} · {LOB_PAIR[record.lob].en}
            </Link>
          ))}
        </div>
      </header>
      <Bi
        zh={<Memo lang="zh" title="帳戶風險摘要" body={brief.zh} brief={brief} />}
        en={<Memo lang="en" title="Account risk summary" body={brief.en} brief={brief} />}
      />
      <details className="rounded-lg border border-line px-4 py-3">
        <summary className="min-h-11 cursor-pointer text-sm">電郵原文 · Original email</summary>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs text-muted">{account.emailText}</pre>
      </details>
      <details className="rounded-lg border border-line px-4 py-3">
        <summary className="min-h-11 cursor-pointer text-sm">純文字，方便貼到檔案 · Plain text for the file</summary>
        <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs">{plain}</pre>
      </details>
    </div>
  );
}

function Memo({
  lang,
  title,
  body,
  brief,
}: {
  lang: "zh" | "en";
  title: string;
  body: string;
  brief: ReturnType<typeof buildBrief>;
}) {
  const watch = lang === "zh" ? "要留意的轉介" : "Referral checks";
  const linesTitle = lang === "zh" ? "業務線" : "Lines";
  const gapTitle = lang === "zh" ? "未寫明" : "Not stated";
  const none = lang === "zh" ? "沒有需要轉介的項目。" : "Nothing needs a referral.";
  const noGap = lang === "zh" ? "示範欄位都有讀到。" : "The demo fields were all read.";
  const watched = brief.lines.flatMap((line) => line.attention.map((item) => `${LOB_PAIR[line.lob][lang]}${lang === "zh" ? "：" : ": "}${item[lang]}`));
  const gaps = brief.lines.flatMap((line) => line.missing.map((item) => `${LOB_PAIR[line.lob][lang]}${lang === "zh" ? "：" : ": "}${item[lang]}`));
  return (
    <article className="grid gap-4">
      <h2 className="font-serif text-2xl">{title}</h2>
      <p className="text-sm">{body}</p>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">{linesTitle}</h3>
        {brief.lines.length === 0 ? <p className="text-sm text-muted">{lang === "zh" ? "未有業務線。" : "No line of business."}</p> : null}
        <ul className="grid gap-2">
          {brief.lines.map((line) => (
            <li key={line.lob} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span>{LOB_PAIR[line.lob][lang]}</span>
              {line.overall ? <OverallMark overall={line.overall} lang={lang} /> : <span className="text-xs text-muted">{OVERALL_PAIR.NEEDS_REVIEW[lang]}</span>}
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">{watch}</h3>
        {watched.length === 0 ? <p className="text-sm text-muted">{none}</p> : (
          <ul className="grid gap-2 text-sm">
            {watched.map((item) => <li key={item} className="rounded-md bg-raised px-3 py-2">{item}</li>)}
          </ul>
        )}
        {watched.length > 0 ? (
          <p className="text-sm">{lang === "zh" ? "這些要轉上更高層，由同事決定。系統不會自己批。" : "These go to a higher level. A colleague decides. The system does not approve them."}</p>
        ) : null}
      </section>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">{lang === "zh" ? "價錢同條款" : "Price and terms"}</h3>
        <p className="text-sm text-muted">
          {lang === "zh"
            ? "未有公司評分表，所以不會建議保費。標準條款亦未載入。官網產品介紹不能代替核保條款。評分表和標準條款放到指定的 SharePoint 之後，這裡才可以建議。"
            : "There is no company rating sheet, so no premium is suggested. Standard terms are not loaded. A public product page is not an underwriting wording. Price and terms can be suggested only after that material is in the designated SharePoint library."}
        </p>
      </section>
      <section className="grid gap-2">
        <h3 className="text-sm font-medium">{gapTitle}</h3>
        {gaps.length === 0 ? <p className="text-sm text-muted">{noGap}</p> : (
          <ul className="grid gap-1 text-sm text-muted">
            {gaps.map((item) => <li key={item}>{item}</li>)}
          </ul>
        )}
      </section>
    </article>
  );
}

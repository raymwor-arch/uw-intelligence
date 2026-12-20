import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PROMPTS } from "@/lib/uw/chat";
import { passageById } from "@/lib/uw/sources";
import { useUw } from "@/lib/uw/store";
import { can } from "@/lib/uw/access";
import { Bi } from "@/components/bi";
import { PROMPT_ZH, toZh } from "@/lib/uw/zh";
import { Button, SelectField } from "@/components/ui";
import type { Lob } from "@/lib/uw/types";

export const Route = createFileRoute("/assistant")({ component: Assistant });

function Assistant() {
  const messages = useUw((s) => s.messages);
  const ask = useUw((s) => s.ask);
  const clearChat = useUw((s) => s.clearChat);
  const context = useUw((s) => s.chatContext);
  const setChatContext = useUw((s) => s.setChatContext);
  const flags = useUw((s) => s.flags);
  const role = useUw((s) => s.role);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [openHow, setOpenHow] = useState<string | null>(null);
  const allowed = can(role, "chat");

  function send(text: string) {
    const question = text.trim();
    if (!question || pending || !allowed) return;
    setDraft("");
    setPending(question);
    window.setTimeout(() => {
      ask(question);
      setPending(null);
    }, 320);
  }

  async function copyAnswer(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div>
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">指引助手</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Library assistant</h1>}
      />
      <Bi
        zh={<p className="mb-5 text-sm text-muted">助手只搜尋而家這套示範指引。它不會跑完整套必查規則，所以不會說「不用轉介」。</p>}
        en={<p className="mb-5 text-sm text-muted">The assistant searches only the demo guidelines now loaded. It does not run the full mandatory checks, so it will not say that no referral is required.</p>}
      />
      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <aside className="grid gap-3">
          <SelectField label="業務線 · Line of business" value={context.lob} onChange={(event) => setChatContext({ lob: event.target.value as Lob | "Any" })}>
            {["Any", "Property", "EC", "SME Package", "Professional Liability", "General"].map((lob) => <option key={lob}>{lob}</option>)}
          </SelectField>
          <label className="grid gap-1 text-sm">
            <span>評估日 · Assessment date</span>
            <input type="date" value={context.asOf} onChange={(event) => setChatContext({ asOf: event.target.value })} className="min-h-11 rounded-md border border-line bg-bg px-3" />
            <span className="text-xs text-muted">香港業務日。除非設定打開歷史模式，已取代的備註不會用。 Hong Kong business date. Superseded notes stay out unless Settings turns historical mode on.</span>
          </label>
          <label className="grid gap-1 text-sm">
            <span>業務類型 · Business type</span>
            <input value={context.businessType} onChange={(event) => setChatContext({ businessType: event.target.value })} className="min-h-11 rounded-md border border-line bg-bg px-3" placeholder="可留空 · Optional" />
          </label>
          <p className="text-xs text-muted">外部內容 · External: {flags.externalContext ? "開 on" : "關 off"}。歷史來源 · Historical: {flags.historicalSources ? "開 on" : "關 off"}。中斷模擬 · Outage: {flags.simulateOutage ? "開 on" : "關 off"}。管理員示範角色才可在設定更改。</p>
          <div className="grid gap-2">
            {PROMPTS.map((prompt) => (
              <button key={prompt.text} type="button" className="min-h-11 rounded-md border border-line px-3 py-2 text-left text-sm" onClick={() => send(prompt.text)} disabled={!allowed || Boolean(pending)}>
                <span className="block">{PROMPT_ZH[prompt.text] ?? prompt.text}</span>
                <span className="block text-xs text-muted">{prompt.text}</span>
              </button>
            ))}
          </div>
        </aside>
        <section className="grid gap-3">
          <div className="grid max-h-[42rem] gap-3 overflow-y-auto pr-1" aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={message.role === "user" ? "ml-8 rounded-lg bg-raised px-3 py-2 text-sm" : "rounded-lg border border-line bg-surface px-3 py-3"}>
                {message.role === "user" ? <p>{message.text}</p> : null}
                {message.role === "orientation" ? (
                  <Bi zh={<p className="text-sm text-muted">{toZh(message.text)}</p>} en={<p className="text-sm text-muted">{message.text}</p>} />
                ) : null}
                {message.role === "assistant" && message.answer ? <AnswerCard answerId={message.id} answer={message.answer} openHow={openHow === message.id} onToggle={() => setOpenHow(openHow === message.id ? null : message.id)} onCopy={() => copyAnswer(message.answer?.error ? message.answer.error : message.answer?.answer ?? "")} copied={copied} /> : null}
              </article>
            ))}
            {pending ? (
              <>
                <article className="ml-8 rounded-lg bg-raised px-3 py-2 text-sm">{pending}</article>
                <p className="text-sm text-muted">正在搜尋示範庫… Searching the synthetic library…</p>
              </>
            ) : null}
            {messages.length <= 1 && !pending ? <p className="text-sm text-muted">發問，或用建議問題。海運貨物刻意不在這套庫裡。 Ask a question, or use a suggested prompt. Marine cargo is intentionally absent from this library.</p> : null}
          </div>
          <form className="grid gap-2" onSubmit={(event) => { event.preventDefault(); send(draft); }}>
            <label className="grid gap-1 text-sm">
              <span>問題 · Question</span>
              <textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); send(draft); } }} className="min-h-24 rounded-md border border-line bg-bg px-3 py-2" disabled={!allowed} />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" variant="primary" disabled={!allowed || !draft.trim() || Boolean(pending)}>送出 · Send</Button>
              <Button type="button" variant="quiet" onClick={() => clearChat()}>清除對話 · Clear conversation</Button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}

function AnswerCard({
  answerId,
  answer,
  openHow,
  onToggle,
  onCopy,
  copied,
}: {
  answerId: string;
  answer: NonNullable<ReturnType<typeof useUw.getState>["messages"][number]["answer"]>;
  openHow: boolean;
  onToggle: () => void;
  onCopy: () => void;
  copied: boolean;
}) {
  if (answer.error) {
    return (
      <div>
        <Bi zh={<p className="text-sm text-terra">{toZh(answer.error)}</p>} en={<p className="text-sm text-terra">{answer.error}</p>} />
        <Bi zh={<p className="mt-2 text-xs text-muted">{toZh(answer.howAssessed)}</p>} en={<p className="mt-2 text-xs text-muted">{answer.howAssessed}</p>} />
      </div>
    );
  }
  return (
    <div className="grid gap-3 text-sm">
      <Bi zh={<Section title="處理說明" body={toZh(answer.processNote)} />} en={<Section title="Process note" body={answer.processNote} />} />
      <Bi zh={<Section title="回答" body={toZh(answer.answer)} />} en={<Section title="Answer" body={answer.answer} />} />
      <Bi
        zh={<ClaimList title="適用的示範來源" claims={answer.axaRequirements} translate />}
        en={<ClaimList title="Applicable demo sources" claims={answer.axaRequirements} />}
      />
      <Bi
        zh={<ClaimList title="分析" claims={answer.analysis} translate />}
        en={<ClaimList title="Analysis" claims={answer.analysis} />}
      />
      <Bi
        zh={<Section title="轉介含意" body="要覆核。聊天沒有跑必查規則，所以這不是通過，也不是「不用轉介」。" />}
        en={<Section title="Referral implications" body="Needs review. Chat did not evaluate the mandatory rule set, so this is not a clearance and not a 'no referral'." />}
      />
      <Bi
        zh={<Section title="未寫明" body={answer.missingInformation.map((item) => toZh(item)).join(" ")} />}
        en={<Section title="Missing information" body={answer.missingInformation.join(" ")} />}
      />
      <Bi
        zh={<Section title="建議的下一步" body={answer.nextSteps.map((item) => toZh(item)).join(" ")} />}
        en={<Section title="Recommended next steps" body={answer.nextSteps.join(" ")} />}
      />
      {answer.externalContext.length ? (
        <div className="rounded-md border border-line bg-bg p-3">
          <p className="text-xs tracking-widest text-amber uppercase">外部內容，不是公司規則 · External context — not an insurer rule</p>
          {answer.externalContext.map((claim) => (
            <p key={claim.claim} className="mt-1">{toZh(claim.claim)} · {claim.claim}</p>
          ))}
        </div>
      ) : null}
      {answer.historical.length ? (
        <div className="rounded-md border border-line bg-bg p-3">
          <p className="text-xs tracking-widest text-muted uppercase">歷史，不再有效 · Historical — not operative</p>
          {answer.historical.map((claim) => (
            <p key={claim.claim} className="mt-1">{toZh(claim.claim)} · {claim.claim}</p>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {answer.citations.filter((item) => !item.id.startsWith("EXT-")).map((citation) => {
          const passage = passageById(citation.id);
          return passage ? (
            <Link key={citation.id} to="/library/$docId" params={{ docId: passage.documentId }} hash={citation.id} className="min-h-11 rounded-md border border-line px-3 py-2 text-xs">
              {citation.id} · {citation.locator}
            </Link>
          ) : null;
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="quiet" onClick={onCopy}>{copied ? "已複製 · Copied" : "複製回答 · Copy answer"}</Button>
        <Button type="button" variant="ghost" aria-expanded={openHow} aria-controls={`how-${answerId}`} onClick={onToggle}>怎樣評估 · How assessed</Button>
      </div>
      {openHow ? (
        <Bi zh={<p id={`how-${answerId}`} className="text-xs text-muted">{toZh(answer.howAssessed)}</p>} en={<p className="text-xs text-muted">{answer.howAssessed}</p>} />
      ) : null}
    </div>
  );
}

function Section({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <p className="text-xs tracking-widest text-muted uppercase">{title}</p>
      <p className="mt-1">{body}</p>
    </div>
  );
}

function ClaimList({ title, claims, translate = false }: { title: string; claims: { claim: string; citationIds: string[] }[]; translate?: boolean }) {
  if (!claims.length) return null;
  return (
    <div>
      <p className="text-xs tracking-widest text-muted uppercase">{title}</p>
      <ul className="mt-1 grid gap-1">
        {claims.map((claim) => (
          <li key={claim.claim}>{translate ? toZh(claim.claim) : claim.claim} <span className="text-copper">{claim.citationIds.join(", ")}</span></li>
        ))}
      </ul>
    </div>
  );
}

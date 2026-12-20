import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { TEMPLATES, type SummaryTemplate } from "@/lib/uw/templates";
import { Bi } from "@/components/bi";
import { cn } from "@/lib/cn";

export const Route = createFileRoute("/templates")({ component: TemplatesPage });

function TemplatesPage() {
  const [id, setId] = useState<SummaryTemplate["id"]>("property");
  const item = TEMPLATES.find((template) => template.id === id) ?? TEMPLATES[0];

  return (
    <div className="grid gap-6">
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">摘要模板</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Summary templates</h1>}
      />
      <Bi
        zh={<p className="text-sm text-muted">這是每條業務線的摘要應該長什麼樣。上面是給核保同事看的一頁。下面是研究後可以放進摘要的欄位，之後你再刪。數字是虛構的。這不是報價，也不是公司指引。</p>}
        en={<p className="text-sm text-muted">This is the shape of the summary for each line. The top is the one page an underwriter reads. The list underneath is what public practice says can sit in that summary. You can cut it later. The figures are fictional. This is not a quote and not a company guideline.</p>}
      />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Line of business">
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            type="button"
            role="tab"
            aria-selected={template.id === item.id}
            onClick={() => setId(template.id)}
            className={cn(
              "min-h-11 rounded-md border px-3 text-left text-sm",
              template.id === item.id ? "border-copper bg-copper/10" : "border-line",
            )}
          >
            <span className="block">{template.zh}</span>
            <span className="block text-xs text-faint">{template.en}</span>
          </button>
        ))}
      </div>

      <article className="grid gap-6 rounded-lg border border-line bg-surface p-4 sm:p-6">
        <Bi
          zh={<p className="text-sm text-muted">{item.whyZh}</p>}
          en={<p className="text-sm text-muted">{item.whyEn}</p>}
        />
        {item.blocks.map((block) => (
          <section key={block.titleEn} className="grid gap-3">
            <Bi
              zh={<h2 className="font-serif text-2xl">{block.titleZh}</h2>}
              en={<h2 className="font-serif text-2xl">{block.titleEn}</h2>}
            />
            <ul className="grid gap-2">
              {block.rows.map((row) => (
                <li key={row.en} className={cn("rounded-md border border-line px-3 py-2", row.gap && "border-terra/40 bg-terra-bg/40")}>
                  <Bi
                    zh={<p className="text-sm"><span className="text-muted">{row.zh}</span><span className="mt-0.5 block font-medium">{row.valueZh}</span></p>}
                    en={<p className="text-sm"><span className="text-muted">{row.en}</span><span className="mt-0.5 block font-medium">{row.valueEn}</span></p>}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="rounded-md border border-terra/40 bg-terra-bg/50 px-3 py-3">
          <Bi
            zh={<p className="text-sm"><span className="font-medium">轉介</span><span className="mt-1 block">{item.referZh}</span></p>}
            en={<p className="text-sm"><span className="font-medium">Referral</span><span className="mt-1 block">{item.referEn}</span></p>}
          />
        </section>
        <section className="rounded-md border border-line px-3 py-3">
          <Bi
            zh={<p className="text-sm"><span className="font-medium">條款方向</span><span className="mt-1 block">{item.termsZh}</span></p>}
            en={<p className="text-sm"><span className="font-medium">Terms direction</span><span className="mt-1 block">{item.termsEn}</span></p>}
          />
        </section>
      </article>

      <section className="grid gap-4">
        <Bi
          zh={<h2 className="font-serif text-2xl">這條線可以放進摘要的欄位</h2>}
          en={<h2 className="font-serif text-2xl">Fields this line can carry</h2>}
        />
        <div className="grid gap-3">
          {item.fields.map((group) => (
            <div key={group.en} className="rounded-lg border border-line px-3 py-3">
              <Bi
                zh={<h3 className="text-sm font-medium">{group.zh}</h3>}
                en={<h3 className="text-sm font-medium">{group.en}</h3>}
              />
              <ul className="mt-2 grid gap-1 sm:grid-cols-2">
                {group.items.map((field) => (
                  <li key={field.en} className="text-sm text-muted">{field.zh} · {field.en}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Bi
          zh={<p className="text-xs text-faint">來源是公開文件，不是這些公司的內部核保權限：Lloyd’s 市場用的 Market Reform Contract 六個部分（風險、資料、承保份額、認購、稅務與合規、經紀報酬）；Chubb 澳洲商業財產三步收件清單和新加坡財產風險問卷；ACORD 140 的 COPE；香港保監局僱員補償投保表格方向，以及 Chubb 香港、QBE 香港的公開表格；Zurich 英國 Commercial Combined 的產品說明；AIG 新加坡指定專業責任投保書。</p>}
          en={<p className="text-xs text-faint">Sources are public papers, not those companies’ internal authorities: the six parts of the Lloyd’s Market Reform Contract (risk, information, security, subscription, fiscal and regulatory, broker remuneration); Chubb Australia’s three-step commercial property checklist and its Singapore property questionnaire; COPE on ACORD 140; the Hong Kong Insurance Authority employees’ compensation proposal direction, plus Chubb Hong Kong and QBE Hong Kong public forms; Zurich UK’s Commercial Combined product pages; AIG Singapore’s specified-professions proposal.</p>}
        />
      </section>
    </div>
  );
}

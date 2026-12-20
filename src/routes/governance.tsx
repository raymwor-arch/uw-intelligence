import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DOCUMENTS } from "@/lib/uw/sources";
import { RULES } from "@/lib/uw/rules";
import { runSelfChecks } from "@/lib/uw/self-check";
import { useUw } from "@/lib/uw/store";
import { Bi } from "@/components/bi";
import { CHECK_ZH } from "@/lib/uw/zh";
import { Panel } from "@/components/ui";

export const Route = createFileRoute("/governance")({ component: Governance });

const COVERAGE = [
  ["FR-CHAT-001 to 004", "助手分段、引用，以及沒有來源就拒絕。", "Assistant sections, citations, refusal when no source"],
  ["FR-KB-001 to 003", "指引庫篩選、已取代的仍然可見、衝突會顯示。", "Library filters, superseded kept visible, conflicts shown"],
  ["FR-DOC-001 to 003", "示範收件不讀檔、資料狀態、修改。", "Demo intake without parsing, fact states, edits"],
  ["FR-CASE-001 to 003", "本地個案、版本、可下載報告。", "Local cases, revisions, downloadable report"],
  ["FR-RULE-001 to 004", "確定性引擎、五種結果、未知不能通過。", "Deterministic engine, five outcomes, no clearance on unknown"],
  ["FR-RISK-001 to 004", "發現、跟進、情景、轉介草稿。", "Findings, follow-ups, scenarios, draft referral"],
  ["FR-GOV-001", "自檢在這裡量度。其他圖只是示範個案的數目。", "Self-checks are measured here; other charts are counts of demo cases"],
  ["FR-SEC-001", "示範橫額不能當成正式系統關掉。", "Synthetic banner cannot be dismissed as a live system"],
];

function Governance() {
  const cases = useUw((s) => s.cases);
  const [checks] = useState(() => runSelfChecks());
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const passed = checks.filter((check) => check.pass).length;
  const feedback = cases.flatMap((item) => item.feedback.map((note) => ({ ...note, title: item.title })));
  const conflicts = cases.flatMap((item) => {
    const latest = item.revisions.at(-1);
    return (latest?.findings ?? []).filter((finding) => finding.outcome === "CONFLICT").map((finding) => ({ caseTitle: item.title, finding }));
  });
  const counts = ["REFERRAL_REQUIRED", "NEEDS_REVIEW", "NO_TRIGGER_IDENTIFIED"].map((name) => ({
    name: name === "REFERRAL_REQUIRED" ? "要轉介 Referral" : name === "NEEDS_REVIEW" ? "要覆核 Review" : "未見觸發 No trigger",
    count: cases.filter((item) => item.revisions.at(-1)?.overall === name).length,
  }));

  return (
    <div>
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">管治</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Governance</h1>}
      />
      <Bi
        zh={<p className="mb-5 text-sm text-muted">下面的通過數是這部瀏覽器裡的示範自檢，不是正式準確率，也不是核保研究。</p>}
        en={<p className="mb-5 text-sm text-muted">The pass count below is a demo self-check in this browser. It is not a production accuracy claim and it is not an underwriting study.</p>}
      />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Panel className="p-4">
          <p className="text-xs tracking-widest text-muted uppercase">引擎自檢 · Engine self-checks</p>
          <p className="font-serif text-4xl tabular-nums">{passed}/{checks.length}</p>
          <p className="text-xs text-muted">今次在這部瀏覽器量度，不是模型分數。 Measured in this session. Not a model score.</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-xs tracking-widest text-muted uppercase">只供說明 · Illustrative only</p>
          <p className="mt-2 text-sm">規格裡的搜尋、引用和轉介目標是驗收目標。這個原型沒有把它們報成已達成。</p>
          <p className="mt-2 text-sm text-muted">Retrieval, citation and referral targets in the specification are acceptance goals. This prototype does not report them as achieved.</p>
        </Panel>
        <Panel className="p-4">
          <p className="text-xs tracking-widest text-muted uppercase">來源狀況 · Source health</p>
          <p className="mt-2 text-sm">有效 Active {DOCUMENTS.filter((doc) => doc.approvalStatus === "active").length} · 已取代 superseded {DOCUMENTS.filter((doc) => doc.approvalStatus === "superseded").length} · 檔案內規則 rules {RULES.length}。同步 Sync：未連接 not connected。</p>
        </Panel>
      </div>
      <Panel className="mb-4 h-64 p-4">
        <p className="mb-2 text-xs text-muted">最新示範個案的結果，只是這裡的計數，不是正式指標。要轉介 Referral {counts[0]?.count ?? 0} · 要覆核 Review {counts[1]?.count ?? 0} · 未見觸發 No trigger {counts[2]?.count ?? 0}。 Latest demo-case outcomes. Counted here, not a production metric.</p>
        {mounted ? (
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={counts}>
              <XAxis dataKey="name" stroke="var(--color-muted)" />
              <YAxis allowDecimals={false} stroke="var(--color-muted)" />
              <Tooltip />
              <Bar dataKey="count" fill="var(--color-copper)" radius={4} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-sm text-muted">圖表跟頁面一起載入。 Chart loads with the page.</p>
        )}
      </Panel>
      <section className="mb-4">
        <h2 className="font-serif text-2xl">自檢結果 · Self-check results</h2>
        <ul className="mt-2 grid gap-1">
          {checks.map((check) => (
            <li key={check.id} className="flex flex-wrap justify-between gap-2 rounded-md border border-line px-3 py-2 text-sm">
              <span>
                <span className="block">{check.id} · {CHECK_ZH[check.name] ?? check.name}</span>
                <span className="block text-xs text-muted">{check.name}</span>
              </span>
              <span className={check.pass ? "text-sage" : "text-terra"}>{check.pass ? "通過 · Pass" : "失敗 · Fail"}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="mb-4">
        <h2 className="font-serif text-2xl">未解決的衝突 · Open conflicts</h2>
        {conflicts.length === 0 ? <p className="mt-2 text-sm text-muted">最新版本沒有衝突。 No conflicting finding on the latest revisions.</p> : null}
        <ul className="mt-2 grid gap-2">
          {conflicts.map((item) => (
            <li key={item.finding.id + item.caseTitle} className="rounded-md border border-line px-3 py-2 text-sm">
              {item.caseTitle}: {item.finding.explanation}
            </li>
          ))}
        </ul>
      </section>
      <section className="mb-4">
        <h2 className="font-serif text-2xl">意見隊列 · Feedback queue</h2>
        {feedback.length === 0 ? <p className="mt-2 text-sm text-muted">未有意見。打開一項結果，標成正確、不正確或不清楚。 No feedback yet. Open a finding and mark it correct, incorrect or unclear.</p> : null}
        <ul className="mt-2 grid gap-2">
          {feedback.map((item) => (
            <li key={item.id} className="text-sm">{item.title} · {item.ruleId} · {item.vote} · {item.reason}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-serif text-2xl">第一階段對照 · Stage 1 map</h2>
        <ul className="mt-2 grid gap-2">
          {COVERAGE.map(([id, zh, en]) => (
            <li key={id} className="text-sm"><span className="text-copper">{id}.</span> {zh} <span className="text-muted">{en}</span></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

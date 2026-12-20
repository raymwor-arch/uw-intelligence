import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { can, ROLE_LABEL } from "@/lib/uw/access";
import { DEMO_PROVIDER, DEMO_RULESET, type Lob } from "@/lib/uw/types";
import { useUw } from "@/lib/uw/store";
import { Bi } from "@/components/bi";
import { Button, ConfirmDialog, TextField } from "@/components/ui";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

function SettingsPage() {
  const role = useUw((s) => s.role);
  const flags = useUw((s) => s.flags);
  const setFlag = useUw((s) => s.setFlag);
  const resetDemo = useUw((s) => s.resetDemo);
  const registerDraft = useUw((s) => s.registerDraft);
  const sharePointUrl = useUw((s) => s.sharePointUrl ?? "");
  const setSharePoint = useUw((s) => s.setSharePoint);
  const [draftUrl, setDraftUrl] = useState(sharePointUrl);
  const [urlError, setUrlError] = useState("");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [lob, setLob] = useState<Lob>("General");
  const admin = can(role, "settings");
  const knowledge = can(role, "library-draft");

  return (
    <div className="max-w-2xl">
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">設定</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Settings</h1>}
      />
      <Bi
        zh={<p className="mb-4 text-sm text-muted">而家角色係 {ROLE_LABEL[role]}。換角色只係這部瀏覽器的標籤，不是登入。</p>}
        en={<p className="mb-4 text-sm text-muted">The demo role is {ROLE_LABEL[role]}. Changing it is a local label, not a login.</p>}
      />
      <section className="grid gap-3 rounded-lg border border-line p-4">
        <h2 className="font-serif text-2xl">SharePoint 位置 · SharePoint location</h2>
        <p className="text-sm">把公司指定的指引庫網址記在這部瀏覽器。系統尚未登入，亦未讀取裡面的檔案。風險摘要仍然用下面那套示範指引。</p>
        <p className="text-sm text-muted">Save the designated guidelines library address in this browser. The system is not signed in and has not read the files. The risk summary still uses the demo guidelines below.</p>
        <TextField label="SharePoint 網址 · URL" value={draftUrl} onChange={(event) => setDraftUrl(event.target.value)} placeholder="https://….sharepoint.com/…" />
        {urlError ? <p className="text-sm text-terra">{urlError}</p> : null}
        {sharePointUrl ? <p className="break-all text-sm text-muted">已記下 · Saved: {sharePointUrl}</p> : <p className="text-sm text-muted">未設定 · Not set</p>}
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="primary" onClick={() => {
            const next = draftUrl.trim();
            if (!next) {
              setSharePoint("");
              setUrlError("");
              return;
            }
            try {
              const url = new URL(next);
              if (url.protocol !== "https:") {
                setUrlError("只接受 https。 Only https is accepted.");
                return;
              }
              setSharePoint(url.toString());
              setUrlError("");
            } catch {
              setUrlError("這不是一個網址。 That is not a web address.");
            }
          }}>記下位置 · Save location</Button>
          <Button type="button" variant="quiet" onClick={() => { setDraftUrl(""); setSharePoint(""); setUrlError(""); }}>清除 · Clear</Button>
        </div>
      </section>
      <section className="mt-4 grid gap-3 rounded-lg border border-line p-4">
        <h2 className="font-serif text-2xl">環境 · Environment</h2>
        <p className="text-sm">規則集 {DEMO_RULESET}。供應 {DEMO_PROVIDER}。SharePoint 檔案：未讀取。 Ruleset {DEMO_RULESET}. Files at the SharePoint location are not being read.</p>
        <Toggle label="聊天顯示已標明的外部內容 · Show labelled external context" checked={flags.externalContext} disabled={!admin} onChange={(value) => setFlag("externalContext", value)} />
        <Toggle label="聊天包括已取代文件 · Include superseded documents" checked={flags.historicalSources} disabled={!admin} onChange={(value) => setFlag("historicalSources", value)} />
        <Toggle label="模擬供應中斷 · Simulate a provider outage" checked={flags.simulateOutage} disabled={!admin} onChange={(value) => setFlag("simulateOutage", value)} />
        <Toggle label="知識同步已完成 · Knowledge sync is complete" checked={flags.knowledgeComplete} disabled={!admin} onChange={(value) => setFlag("knowledgeComplete", value)} />
        {!admin ? <p className="text-sm text-muted">Flags stay with the system administrator demo role. The synthetic banner cannot be switched off.</p> : null}
      </section>
      <section className="mt-4 grid gap-3 rounded-lg border border-line p-4">
        <h2 className="font-serif text-2xl">Draft source</h2>
        <p className="text-sm text-muted">A knowledge administrator can register a local draft. It cannot be published as an active rule.</p>
        <TextField label="Draft title" value={title} onChange={(event) => setTitle(event.target.value)} disabled={!knowledge} />
        <label className="grid gap-1 text-sm">
          Line
          <select value={lob} disabled={!knowledge} onChange={(event) => setLob(event.target.value as Lob)} className="min-h-11 rounded-md border border-line bg-bg px-2">
            {["General", "Property", "EC", "SME Package", "Professional Liability"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <Button type="button" disabled={!knowledge || !title.trim()} onClick={() => {
          registerDraft({
            id: `DEMO-DRAFT-${Math.random().toString(36).slice(2, 8)}`,
            title: title.startsWith("DEMO") ? title : `DEMO ${title}`,
            sourceSystem: "synthetic-library",
            lobTags: [lob],
            jurisdictionTags: ["HK"],
            documentCategory: "Draft",
            authorityCategory: "Unapproved",
            approvalStatus: "draft",
            version: "0.1",
            effectiveFrom: "2026-12-18",
            supersedes: [],
            owner: "Demo knowledge administrator",
            restricted: false,
            checksum: "local-draft",
            summary: "Local draft. Not citable and not an active rule.",
          });
          setTitle("");
        }}>Register draft</Button>
        <Button type="button" variant="quiet" disabled title="Stage 1 cannot publish an active rule.">Publish as active rule</Button>
      </section>
      <section className="mt-4">
        <Button type="button" variant="danger" disabled={!can(role, "reset-demo")} onClick={() => setOpen(true)}>Restore sample data</Button>
      </section>
      <ConfirmDialog
        open={open}
        title="Restore the fictional sample pack?"
        body="This replaces cases, chat and drafts in this browser with the original five samples. It does not contact a server."
        confirmLabel="Restore"
        danger
        onClose={() => setOpen(false)}
        onConfirm={() => {
          resetDemo();
          setOpen(false);
        }}
      />
    </div>
  );
}

function Toggle({ label, checked, disabled, onChange }: { label: string; checked: boolean; disabled: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 text-sm">
      <span>{label}</span>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(event) => onChange(event.target.checked)} className="size-5" />
    </label>
  );
}

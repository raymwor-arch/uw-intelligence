import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { visibleDocuments } from "@/lib/uw/chat";
import { useUw } from "@/lib/uw/store";
import { Bi } from "@/components/bi";

export const Route = createFileRoute("/library")({ component: Library });

function Library() {
  const role = useUw((s) => s.role);
  const extra = useUw((s) => s.extraSources);
  const sharePointUrl = useUw((s) => s.sharePointUrl ?? "");
  const [query, setQuery] = useState("");
  const [lob, setLob] = useState("All");
  const [status, setStatus] = useState("All");
  const docs = useMemo(() => {
    const pool = [...visibleDocuments(role), ...extra];
    return pool.filter((doc) => {
      const hay = `${doc.title} ${doc.summary} ${doc.documentCategory}`.toLowerCase();
      if (query && !hay.includes(query.toLowerCase())) return false;
      if (lob !== "All" && !doc.lobTags.some((tag) => tag === lob)) return false;
      if (status !== "All" && doc.approvalStatus !== status) return false;
      return true;
    });
  }, [extra, lob, query, role, status]);

  return (
    <div>
      <Bi
        zh={<h1 className="font-serif text-3xl sm:text-4xl">指引庫</h1>}
        en={<h1 className="font-serif text-3xl sm:text-4xl">Guidelines</h1>}
      />
      <section className="mb-4 rounded-lg border border-line bg-surface p-4 text-sm">
        <p>而家驗證用緊的是這套示範指引，不是 SharePoint 裡的檔。</p>
        <p className="text-muted">The checks currently run against this demo set, not the files in SharePoint.</p>
        <p className="mt-2 break-all">{sharePointUrl ? `已記位置 · Location saved: ${sharePointUrl}` : "設定裡還沒有 SharePoint 位置。 No SharePoint location in Settings yet."}</p>
      </section>
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <label className="grid gap-1 text-sm">
          <span>搜尋 · Search</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 rounded-md border border-line bg-bg px-3" />
        </label>
        <label className="grid gap-1 text-sm">
          <span>業務線 · Line</span>
          <select value={lob} onChange={(event) => setLob(event.target.value)} className="min-h-11 rounded-md border border-line bg-bg px-2">
            {["All", "Property", "EC", "SME Package", "Professional Liability", "General"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          <span>狀態 · Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 rounded-md border border-line bg-bg px-2">
            {["All", "active", "superseded", "draft"].map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>
      {docs.length === 0 ? <p className="text-sm text-muted">No document matches. Marine cargo is a known gap and has no entry.</p> : null}
      <ul className="grid gap-2">
        {docs.map((doc) => (
          <li key={doc.id}>
            <Link to="/library/$docId" params={{ docId: doc.id }} className="block min-h-11 rounded-lg border border-line bg-surface px-4 py-3">
              <span className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{doc.title}</span>
                <span className="rounded-md bg-raised px-2 py-1 text-xs text-muted">{doc.approvalStatus} · v{doc.version}</span>
              </span>
              <span className="mt-1 block text-sm text-muted">{doc.lobTags.join(", ")} · {doc.documentCategory} · effective {doc.effectiveFrom}{doc.effectiveTo ? ` to ${doc.effectiveTo}` : ""}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

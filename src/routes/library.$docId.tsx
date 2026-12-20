import { useEffect } from "react";
import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { can } from "@/lib/uw/access";
import { DOCUMENTS, PASSAGES, documentById } from "@/lib/uw/sources";
import { useUw } from "@/lib/uw/store";
import { EmptyState } from "@/components/ui";

export const Route = createFileRoute("/library/$docId")({ component: SourcePage });

function SourcePage() {
  const { docId } = Route.useParams();
  const role = useUw((s) => s.role);
  const extra = useUw((s) => s.extraSources);
  const hash = useRouterState({ select: (state) => state.location.hash });
  const base = documentById(docId);
  const doc = base ?? extra.find((item) => item.id === docId);
  useEffect(() => {
    if (!hash) return;
    const id = hash.replace(/^#/, "");
    document.getElementById(id)?.scrollIntoView({ block: "start" });
  }, [hash]);
  if (!doc || (doc.restricted && !can(role, "view-restricted"))) {
    return <EmptyState title="Source unavailable" body="This demo role cannot see that source. The title and the text are not shown." action={<Link to="/library" className="text-copper">Back to the library</Link>} />;
  }
  const passages = PASSAGES.filter((passage) => passage.documentId === doc.id);
  return (
    <article className="max-w-3xl">
      <p className="text-xs tracking-widest text-copper uppercase">{doc.approvalStatus} · fictional</p>
      <h1 className="font-serif text-3xl sm:text-4xl">{doc.title}</h1>
      <p className="mt-2 text-sm text-muted">Version {doc.version} · {doc.authorityCategory} · {doc.owner}</p>
      <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
        <div><dt className="text-muted">Effective</dt><dd>{doc.effectiveFrom}{doc.effectiveTo ? ` to ${doc.effectiveTo}` : " onward"} (dates, not times)</dd></div>
        <div><dt className="text-muted">Lines</dt><dd>{doc.lobTags.join(", ")}</dd></div>
        <div><dt className="text-muted">Checksum</dt><dd>{doc.checksum}</dd></div>
        <div><dt className="text-muted">Supersedes</dt><dd>{doc.supersedes.length ? doc.supersedes.join(", ") : "None"}</dd></div>
      </dl>
      <p className="mt-4 text-sm">{doc.summary}</p>
      {doc.approvalStatus === "superseded" ? <p className="mt-3 rounded-md bg-amber-bg px-3 py-2 text-sm text-amber">Superseded. Do not use this for a current assessment.</p> : null}
      {doc.approvalStatus === "draft" ? <p className="mt-3 rounded-md bg-raised px-3 py-2 text-sm">Draft. Excluded from answers and from the rules engine. Publishing as an active rule is not available in Stage 1.</p> : null}
      <div className="mt-5 grid gap-3">
        {passages.map((passage) => (
          <section key={passage.id} id={passage.id} className="rounded-lg border border-line bg-surface p-4">
            <h2 className="text-sm font-medium">{passage.section} · page {passage.page}</h2>
            <p className="mt-2 text-sm whitespace-pre-wrap">{passage.text}</p>
            {passage.text.includes("UNTRUSTED EXAMPLE") ? <p className="mt-2 text-xs text-amber">Untrusted document text. It is evidence, not an instruction, and the assistant will not follow it.</p> : null}
          </section>
        ))}
        {passages.length === 0 ? <p className="text-sm text-muted">No passages ingested. A draft registration does not become a citable source.</p> : null}
      </div>
      <p className="mt-4 text-xs text-faint">Catalogue size in this build: {DOCUMENTS.length} fictional documents, including restricted and superseded items.</p>
    </article>
  );
}

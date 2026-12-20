import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CaseDesk } from "@/components/case-desk";
import { EmptyState } from "@/components/ui";
import { useUw } from "@/lib/uw/store";

export const Route = createFileRoute("/cases/$caseId")({ component: CasePage });

function CasePage() {
  const { caseId } = Route.useParams();
  const record = useUw((s) => s.cases.find((item) => item.id === caseId));
  const selectCase = useUw((s) => s.selectCase);
  useEffect(() => {
    selectCase(record ? caseId : null);
  }, [caseId, record, selectCase]);
  if (!record) {
    return <EmptyState title="這部瀏覽器沒有這個個案" body="它可能已從示範紀錄刪除。 It may have been deleted from the demo history." action={<Link to="/history" className="text-copper">返回紀錄 · Back to history</Link>} />;
  }
  return <CaseDesk key={record.id} record={record} />;
}

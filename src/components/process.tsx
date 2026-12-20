import { useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/cn";

const STEPS = [
  { n: 1, zh: "收件", en: "Intake" },
  { n: 2, zh: "對指引", en: "Check guidelines" },
  { n: 3, zh: "風險摘要", en: "Risk summary" },
  { n: 4, zh: "同事決定", en: "Colleague decides" },
] as const;

function currentStep(path: string): number {
  if (path === "/" || path.startsWith("/assess")) return 1;
  if (path.startsWith("/library") || path.startsWith("/settings")) return 2;
  if (path.startsWith("/accounts") || path.startsWith("/cases")) return 3;
  return 0;
}

export function ProcessStrip() {
  const path = useRouterState({ select: (state) => state.location.pathname });
  const current = currentStep(path);
  const note = current === 0
    ? { zh: "而家未入某一單。紀錄用來喺帳戶之間跳。", en: "You are not inside one account. History is how you move between them." }
    : {
        zh: `而家係第 ${current} 步，共 ${STEPS.length} 步。系統不會自己承保。`,
        en: `You are on step ${current} of ${STEPS.length}. The system does not bind the risk.`,
      };
  return (
    <div className="mb-5 rounded-lg border border-line bg-surface px-3 py-3">
      <ol className="grid gap-2 sm:grid-cols-4">
        {STEPS.map((step) => (
          <li key={step.n} className={cn("rounded-md px-2 py-2", current === step.n ? "bg-raised" : "")}>
            <p className={cn("text-xs", current === step.n ? "text-copper" : "text-faint")}>{step.n}</p>
            <p className="text-sm">{step.zh}</p>
            <p className="text-xs text-muted">{step.en}</p>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-xs text-muted">{note.zh}</p>
      <p className="text-xs text-faint">{note.en}</p>
    </div>
  );
}
